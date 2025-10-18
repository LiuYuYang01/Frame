import type { Photo as ApiPhoto } from '@/types/app/album';
import type { Photo as DisplayPhoto } from '@/types/app/home';

/**
 * 将API返回的Photo类型转换为照片墙展示所需的Photo类型
 */
export const mapApiPhotoToDisplayPhoto = (apiPhoto: ApiPhoto): DisplayPhoto => {
  // 从image URL中提取文件格式
  const getFormat = (url: string): string => {
    const match = url.match(/\.([^./?]+)(?:[?#]|$)/i);
    return match ? match[1].toUpperCase() : 'JPG';
  };

  // 格式化日期
  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // 从description中提取标签（假设用逗号或空格分隔）
  const getTags = (description: string): string[] => {
    if (!description) return [];
    // 尝试从描述中提取标签，可以根据实际情况调整
    const tags = description.split(/[,，\s]+/).filter(tag => tag.trim());
    return tags.slice(0, 5); // 最多返回5个标签
  };

  return {
    id: apiPhoto.id || 0,
    src: apiPhoto.image,
    width: 1920, // 默认宽度，实际项目中应该从API获取或者通过图片加载后获取
    height: 1080, // 默认高度
    title: apiPhoto.name,
    format: getFormat(apiPhoto.image),
    size: '未知', // API没有提供size信息，可以设置为默认值
    date: formatDate(apiPhoto.createTime),
    tags: getTags(apiPhoto.description),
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
  return new Promise((resolve, reject) => {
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
 * 将API照片转换为展示照片，并加载真实尺寸
 */
export const mapApiPhotoWithDimensions = async (apiPhoto: ApiPhoto): Promise<DisplayPhoto> => {
  const displayPhoto = mapApiPhotoToDisplayPhoto(apiPhoto);
  
  try {
    const { width, height } = await loadImageDimensions(apiPhoto.image);
    displayPhoto.width = width;
    displayPhoto.height = height;
  } catch (error) {
    console.warn('Failed to load image dimensions:', error);
  }
  
  return displayPhoto;
};

/**
 * 批量转换照片列表并加载真实尺寸
 */
export const mapApiPhotosWithDimensions = async (apiPhotos: ApiPhoto[]): Promise<DisplayPhoto[]> => {
  const promises = apiPhotos.map(photo => mapApiPhotoWithDimensions(photo));
  return Promise.all(promises);
};

