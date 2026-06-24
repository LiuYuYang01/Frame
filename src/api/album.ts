import request from '@/utils/request';
import type { Album, QueryAlbumParams } from '@/types/app/album';
import type { Photo } from '@/types/app/photo';

/**
 * 获取相册列表（不传 page/limit 则查询全部，传则分页）
 * @param params 查询参数（分页、关键词搜索）
 */
export const getAlbumListAPI = (params?: QueryAlbumParams) => {
  return request<Paginate<Album[]>>('GET', '/album/public/list', {
    params,
  });
};

/**
 * 查询相册中的照片（不传 page/limit 则查询全部，传则分页）
 * @param id 相册ID
 * @param params 分页参数
 */
export const getAlbumPhotosAPI = (id: number, params?: QueryAlbumParams) => {
  return request<Paginate<Photo[]>>('GET', `/album/public/${id}/photos`, {
    params,
  });
};
