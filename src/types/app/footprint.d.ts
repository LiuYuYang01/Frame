// 足迹相关类型定义

/**
 * 足迹类型
 */
export interface Footprint {
  /** 足迹 ID */
  id: number;
  /** 标题 */
  title: string;
  /** 内容描述 */
  content: string;
  /** 地址 */
  address: string;
  /** 位置坐标（经纬度，格式：'lng,lat'） */
  position: string;
  /** 照片列表 */
  images: string[];
  /** 创建时间（时间戳） */
  createTime: string;
}

