import request from '@/utils/request';
import type { Footprint } from '@/types/app/footprint';

/**
 * 获取足迹列表
 * @returns 足迹列表
 */
export const getMapListAPI = () => {
  return request<Footprint[]>('GET', '/footprint/public/list');
};

