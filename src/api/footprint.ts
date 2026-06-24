import request from '@/utils/request';
import type { Footprint } from '@/types/app/footprint';

// 获取足迹列表（不传 page/limit 则查询全部，传则分页）
export const getMapListAPI = (params?: Page & { keyword?: string }) => {
  return request<Paginate<Footprint[]>>('GET', '/footprint', {
    params,
  });
};
