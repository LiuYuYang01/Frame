import type { Photo as ApiPhoto } from '@/types/app/photo';
import type { Photo as DisplayPhoto } from '@/types/app/home';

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
 * 加载图片并获取真实尺寸
 */
export const loadImageDimensions = (url: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      // 如果加载失败，返回默认尺寸
      resolve({ width: 1920, height: 1080 });
    };
    img.src = url;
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
