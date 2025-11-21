/**
 * 照片类型（前端展示格式）
 */
export interface Photo {
  /** 照片 ID */
  id: number;
  /** 照片源 URL */
  src: string;
  /** 照片宽度（像素） */
  width: number;
  /** 照片高度（像素） */
  height: number;
  /** 照片标题 */
  title: string;
  /** 照片日期（格式化后的字符串） */
  date: string;
  /** 照片描述 */
  description: string;
}