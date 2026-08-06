// 足迹相关类型定义
export interface Footprint {
  /** 足迹 ID */
  id: number;
  /** 标题 */
  title: string;
  /** 内容描述 */
  content?: string;
  /** 地址 */
  address?: string;
  /** 位置坐标（经纬度，格式：'lng,lat'） */
  position?: string;
  /** 封面图片 URL */
  cover?: string;
  /** 关联相册 ID */
  album_id?: number;
  /** 关联相册名称（列表/详情接口附带） */
  album_name?: string;
  /** 关联相册封面（列表/详情接口附带，用于地图标记 fallback） */
  album_cover?: string;
  /** 创建时间 */
  create_time: string;
}
