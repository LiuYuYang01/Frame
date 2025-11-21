/**
 * 通用响应接口
 * @template T 响应数据类型
 */
interface Response<T> {
  /** 状态码，200 表示成功 */
  code: number;
  /** 响应消息 */
  message: string;
  /** 响应数据 */
  data: T;
}

/**
 * 分页数据接口
 * @template T 分页结果数据类型
 */
interface Paginate<T> {
  /** 是否有下一页 */
  next: boolean;
  /** 是否有上一页 */
  prev: boolean;
  /** 当前页码 */
  page: number;
  /** 每页数量 */
  size: number;
  /** 总页数 */
  pages: number;
  /** 总记录数 */
  total: number;
  /** 分页结果数据 */
  result: T;
}