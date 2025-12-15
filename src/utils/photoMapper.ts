import type { Photo as ApiPhoto } from '@/types/app/photo';
import type { Photo as DisplayPhoto } from '@/types/app/home';
import { getOptimizedImageUrl } from './imageOptimizer';

/**
 * 将API返回的Photo类型转换为照片墙展示所需的Photo类型
 */
export const mapApiPhotoToDisplayPhoto = (apiPhoto: ApiPhoto): DisplayPhoto => {
  // 格式化日期
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return {
    id: apiPhoto.id || 0,
    url: apiPhoto.url,
    width: apiPhoto.width || 1920, // 使用API返回的宽度，如果没有则使用默认值
    height: apiPhoto.height || 1080, // 使用API返回的高度，如果没有则使用默认值
    title: apiPhoto.name,
    create_time: formatDate(apiPhoto.create_time),
    description: apiPhoto.description || '',
  };
};

/**
 * 批量转换照片列表
 */
export const mapApiPhotosToDisplayPhotos = (apiPhotos: ApiPhoto[]): DisplayPhoto[] => {
  return apiPhotos.map(mapApiPhotoToDisplayPhoto);
};

/**
 * 加载图片并获取真实尺寸（使用优化后的URL以提高加载速度）
 * 使用一个小尺寸的优化图片来快速获取宽高比，而不是加载原图
 */
export const loadImageDimensions = (url: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve) => {
    // 使用一个小的优化图片（200x200）来快速获取宽高比
    // 这样可以大幅减少加载时间，因为只需要知道宽高比即可
    const optimizedUrl = getOptimizedImageUrl(url, 200, 200);
    const img = new Image();
    img.onload = () => {
      // 获取优化后图片的实际尺寸（naturalWidth/naturalHeight 会保持原始宽高比）
      const aspectRatio = img.naturalHeight / img.naturalWidth;

      // 根据宽高比推算原始尺寸（假设一个合理的基准尺寸）
      // 对于瀑布流布局，我们只需要知道宽高比，具体尺寸可以根据显示区域动态计算
      if (aspectRatio > 1) {
        // 竖图：假设宽度为 1080，高度根据宽高比计算
        resolve({ width: 1080, height: Math.round(1080 * aspectRatio) });
      } else {
        // 横图：假设宽度为 1920，高度根据宽高比计算
        resolve({ width: 1920, height: Math.round(1920 * aspectRatio) });
      }
    };
    img.onerror = () => {
      // 如果加载失败，返回默认尺寸
      resolve({ width: 1920, height: 1080 });
    };
    img.src = optimizedUrl;
  });
};

/**
 * 将API照片转换为展示照片，并加载真实尺寸（如果API没有返回尺寸信息）
 */
export const mapApiPhotoWithDimensions = async (apiPhoto: ApiPhoto): Promise<DisplayPhoto> => {
  const displayPhoto = mapApiPhotoToDisplayPhoto(apiPhoto);

  // 如果API没有返回尺寸信息，则加载图片获取真实尺寸
  if (!apiPhoto.width || !apiPhoto.height) {
    try {
      const { width, height } = await loadImageDimensions(apiPhoto.url);
      displayPhoto.width = width;
      displayPhoto.height = height;
    } catch (error) {
      console.warn('Failed to load image dimensions:', error);
    }
  }

  return displayPhoto;
};

/**
 * 批量转换照片列表并加载真实尺寸（如果API没有返回尺寸信息）
 */
export const mapApiPhotosWithDimensions = async (apiPhotos: ApiPhoto[]): Promise<DisplayPhoto[]> => {
  const promises = apiPhotos.map((photo) => mapApiPhotoWithDimensions(photo));
  return Promise.all(promises);
};
