import type { Photo as ApiPhoto } from '@/types/app/photo';
import type { Photo as DisplayPhoto } from '@/types/app/home';

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/** 将 API 返回的 Photo 转换为照片墙展示格式 */
export const mapApiPhotoToDisplayPhoto = (apiPhoto: ApiPhoto): DisplayPhoto => {
  return {
    id: apiPhoto.id || 0,
    url: apiPhoto.url,
    original_url: apiPhoto.original_url,
    width: apiPhoto.width || 4,
    height: apiPhoto.height || 3,
    title: apiPhoto.name,
    create_time: formatDate(apiPhoto.create_time),
    description: apiPhoto.description || '',
  };
};

export const mapApiPhotosToDisplayPhotos = (apiPhotos: ApiPhoto[]): DisplayPhoto[] => {
  return apiPhotos.map(mapApiPhotoToDisplayPhoto);
};
