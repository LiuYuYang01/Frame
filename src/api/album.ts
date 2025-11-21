import request from '@/utils/request';
import type { Album, QueryAlbumParams } from '@/types/app/album';
import type { Photo } from '@/types/app/photo';

/**
 * 获取相册列表
 * @param params 查询参数（分页、关键词搜索）
 * @returns 分页的相册列表
 */
export const getAlbumListAPI = (params?: QueryAlbumParams) => {
  return request<Paginate<Album[]>>('GET', '/album/list', {
    params,
  });
};

/**
 * 获取相册详情
 * @param id 相册ID
 * @returns 相册详情（包含照片数量）
 */
export const getAlbumDetailAPI = (id: number) => {
  return request<Album>('GET', `/album/detail/${id}`);
};

/**
 * 分页查询相册中的照片
 * @param id 相册ID
 * @param params 分页参数
 * @returns 分页的照片列表
 */
export const getAlbumPhotosAPI = (id: number, params?: QueryAlbumParams) => {
  return request<Paginate<Photo[]>>('GET', `/album/${id}/photos`, {
    params,
  });
};
