import axios, { type AxiosError, type AxiosResponse } from 'axios';
import { serializeParams } from './url';

// 配置项目API域名
export const baseURL = 'http://localhost:3000/api';
// export const baseURL = 'https://frame-api.liuyuyang.net/api';

// 创建 axios 实例
export const instance = axios.create({
  // 项目API根路径
  baseURL,
  // 请求超时的时间
  timeout: 10000,
});

// 用于取消请求
const CancelToken = axios.CancelToken;
const source = CancelToken.source();

// 响应拦截
instance.interceptors.response.use(
  (res: AxiosResponse) => {
    // 只要code不等于200, 就相当于响应失败
    return res.data;
  },
  (err: AxiosError) => {
    return Promise.reject(err.response?.data);
  }
);

const request = <T>(method: string, url: string, reqParams?: Record<string, any>) => {
  return instance.request<Response<T>, Response<T>>({
    method,
    url,
    paramsSerializer: serializeParams,
    ...reqParams,
    cancelToken: source.token,
  });
};

export default request;
