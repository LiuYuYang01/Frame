import request from '@/utils/request';
import type { Footprint } from '@/types/app/footprint';

// 获取足迹列表
export const getMapListAPI = (params?: { page?: number; limit?: number; keyword?: string }) => {
  return request<Paginate<Footprint[]>>('GET', '/footprint', {
    params: {
      page: 1,
      limit: 100,
      ...params,
    },
  });
};

