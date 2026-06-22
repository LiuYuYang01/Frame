/** 去掉七牛 CDN 图片处理参数，返回原图地址 */
export const stripImageProcessing = (url: string): string => {
  if (!url) return '';
  const [base, query] = url.split('?');
  if (!query) return url;
  return query.startsWith('imageView2/') ? base : url;
};

/** 优先使用 original 字段，否则回退到 url 并去掉处理参数 */
export const getOriginalImageUrl = (url?: string, originalUrl?: string): string => {
  const source = originalUrl || url;
  if (!source) return '';
  return stripImageProcessing(source);
};
