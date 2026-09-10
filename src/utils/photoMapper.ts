import type { Photo as ApiPhoto } from '@/types/app/photo';
import type { Photo as DisplayPhoto } from '@/types/app/home';

const IMAGE_EXT_RE = /\.(jpe?g|png|gif|webp|avif|bmp|heic|heif|tiff?)$/i;

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/bmp': '.bmp',
  'image/heic': '.heic',
  'image/heif': '.heif',
  'image/tiff': '.tiff',
};

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/** 从 URL 路径提取图片后缀（忽略 CDN 处理参数） */
const getExtensionFromUrl = (url?: string): string => {
  if (!url) return '';
  try {
    const pathname = new URL(url, 'https://placeholder.local').pathname;
    const match = pathname.match(IMAGE_EXT_RE);
    return match ? match[0].toLowerCase().replace(/\.jpeg$/, '.jpg') : '';
  } catch {
    return '';
  }
};

/** 展示用文件名：hash 补全真实后缀，如 .jpg */
const formatPhotoTitle = (name: string, url?: string, originalUrl?: string, type?: string): string => {
  if (!name) return name;
  if (IMAGE_EXT_RE.test(name)) return name;

  const ext =
    getExtensionFromUrl(originalUrl) ||
    getExtensionFromUrl(url) ||
    (type ? MIME_TO_EXT[type.toLowerCase()] : '') ||
    '.jpg';

  return `${name}${ext}`;
};

/** 将 API 返回的 Photo 转换为照片墙展示格式 */
export const mapApiPhotoToDisplayPhoto = (apiPhoto: ApiPhoto): DisplayPhoto => {
  return {
    id: apiPhoto.id || 0,
    url: apiPhoto.url,
    original_url: apiPhoto.original_url,
    width: apiPhoto.width || 4,
    height: apiPhoto.height || 3,
    size: apiPhoto.size || 0,
    title: formatPhotoTitle(apiPhoto.name, apiPhoto.url, apiPhoto.original_url, apiPhoto.type),
    create_time: formatDate(apiPhoto.create_time),
    description: apiPhoto.description || '',
    tags: apiPhoto.tags || [],
    location: apiPhoto.location || '',
    camera: apiPhoto.camera || '',
  };
};

export const mapApiPhotosToDisplayPhotos = (apiPhotos: ApiPhoto[]): DisplayPhoto[] => {
  return apiPhotos.map(mapApiPhotoToDisplayPhoto);
};
