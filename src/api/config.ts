import request from '@/utils/request';

/**
 * 高德地图配置数据类型
 */
export interface GaodeMapConfig {
  key_code: string;
  security_code: string;
}

/**
 * 获取高德地图配置数据
 * @returns 高德地图配置
 */
export const getGaodeMapConfigDataAPI = () => {
  return request<GaodeMapConfig>('GET', '/config/gaode-map');
};
