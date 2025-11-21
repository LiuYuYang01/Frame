declare module '*.png';
declare module '*.svg';
declare module '*.jpeg';
declare module '*.jpg';

declare module '*.svg?raw' {
  const content: string;
  export default content;
}

declare module '*.svg' {
  const content: string;
  export default content;
}

interface FilterParams {
  page?: number;
  limit?: number;
}

/**
 * 分页参数接口
 */
interface Page {
  /** 页码 */
  page?: number;
  /** 每页数量 */
  limit?: number;
}
