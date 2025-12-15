/**
 * 图片优化工具 - 根据实际显示尺寸生成优化的图片URL
 */

/**
 * 获取优化后的图片URL
 * @param originalUrl 原始图片URL
 * @param displayWidth 实际显示宽度（px）
 * @param displayHeight 实际显示高度（px）
 * @returns 优化后的图片URL
 */
export const getOptimizedImageUrl = (originalUrl: string, displayWidth: number, displayHeight: number): string => {
  // 获取设备像素比，用于高清屏适配
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

  // 根据DPR调整实际加载尺寸，但最大不超过2倍（平衡清晰度和性能）
  const scale = Math.min(dpr, 2);

  // 计算实际需要加载的尺寸
  const targetWidth = Math.ceil(displayWidth * scale);
  const targetHeight = Math.ceil(displayHeight * scale);

  // 添加图片处理参数
  // imageView2/1/w/{width}/h/{height}
  // mode=1: 限定宽度和高度，进行缩放
  const params = `?imageView2/1/w/${targetWidth}/h/${targetHeight}`;

  return originalUrl + params;
};

/**
 * 获取缩略图URL（固定尺寸）
 * @param originalUrl 原始图片URL
 * @param size 缩略图尺寸，默认244px
 * @returns 缩略图URL
 */
export const getThumbnailUrl = (originalUrl: string, size: number = 244): string => {
  return `${originalUrl}?imageView2/1/w/${size}/h/${size}/q/75`;
};

/**
 * 根据容器宽度和列数计算优化后的图片尺寸
 * @param containerWidth 容器宽度
 * @param columns 列数
 * @param gap 间隙
 * @param aspectRatio 图片宽高比（height/width）
 * @returns 优化后的宽高
 */
export const calculateOptimizedSize = (
  containerWidth: number,
  columns: number,
  gap: number,
  aspectRatio: number
): { width: number; height: number } => {
  const itemWidth = (containerWidth - (columns - 1) * gap) / columns;
  const itemHeight = itemWidth * aspectRatio;

  return {
    width: Math.ceil(itemWidth),
    height: Math.ceil(itemHeight),
  };
};
