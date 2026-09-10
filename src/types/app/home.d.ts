/**
 * 照片类型（前端展示格式）
 */
export interface Photo {
  /** 照片 ID */
  id: number;
  /** 列表展示 URL（缩略图） */
  url: string;
  /** 原图 URL */
  original_url?: string;
  /** 照片宽度（像素） */
  width: number;
  /** 照片高度（像素） */
  height: number;
  /** 文件大小（字节） */
  size: number;
  /** 照片标题 */
  title: string;
  /** 照片日期（格式化后的字符串） */
  create_time: string;
  /** 照片描述 */
  description: string;
  /** 照片标签 */
  tags: string[];
  /** 拍摄地点 */
  location?: string;
  /** 拍摄设备 */
  camera?: string;
}