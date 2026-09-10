import { useState, useMemo, useCallback, memo, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { Photo } from '@/types/app/home';

interface PhotoItemProps {
  photo: Photo;
  index: number;
  hoveredId: number | null;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onClick: () => void;
}

// 单个照片组件 - 使用memo优化
export const PhotoItem = memo(({ photo, index, hoveredId, onHoverStart, onHoverEnd, onClick }: PhotoItemProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // 同步已完成（含缓存命中）的图片状态，避免漏掉 onLoad
  const syncFromElement = useCallback((img: HTMLImageElement | null) => {
    if (!img || !img.src) return;
    if (!img.complete) return;

    if (img.naturalWidth > 0) {
      setImageLoaded(true);
      setImageError(false);
    } else {
      setImageError(true);
    }
  }, []);

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
    setImageError(false);
  }, []);

  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  // 换图时重置，并补检缓存图（complete 时可能不会再触发 onLoad）
  useEffect(() => {
    let cancelled = false;
    setImageLoaded(false);
    setImageError(false);

    if (!photo.url) {
      setImageError(true);
      return;
    }

    // 等 src 应用到 DOM 后再检查 complete
    const rafId = requestAnimationFrame(() => {
      if (!cancelled) syncFromElement(imgRef.current);
    });

    // CDN 挂起时既不 onLoad 也不 onError，超时后标失败避免永久转圈
    const timeoutId = window.setTimeout(() => {
      if (cancelled) return;
      const img = imgRef.current;
      if (img && !img.complete) {
        setImageError(true);
      } else {
        syncFromElement(img);
      }
    }, 20000);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
    };
  }, [photo.id, photo.url, syncFromElement]);

  // 缓存动画配置 - 优化悬停效果
  const animationConfig = useMemo(
    () => ({
      initial: { opacity: 0, scale: 0.9 },
      animate: { opacity: 1, scale: 1 },
      transition: {
        duration: 0.2,
        delay: Math.min(index * 0.005, 0.2),
        ease: [0.25, 0.1, 0.25, 1] as const,
      },
      whileHover: {
        zIndex: 10,
        transition: {
          duration: 0.3,
          ease: [0.25, 0.1, 0.25, 1] as const,
        },
      },
      whileTap: { scale: 0.98 },
    }),
    [index]
  );

  // 瀑布流样式 - 不需要固定宽高比
  const containerStyle = useMemo(
    () => ({
      width: '100%',
      height: '100%',
    }),
    []
  );

  // 缓存悬停状态
  const isHovered = hoveredId === photo.id;

  return (
    <motion.div
      {...animationConfig}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      onClick={onClick}
      className="relative overflow-hidden cursor-pointer group photo-item"
      style={{
        ...containerStyle,
        boxShadow: isHovered
          ? '0 20px 40px rgba(0, 0, 0, 0.3)'
          : '0 4px 8px rgba(0, 0, 0, 0.1)',
      }}
    >
      {/* 占位符 */}
      {!imageLoaded && !imageError && (
        <div className="absolute inset-0 bg-gray-800 animate-pulse flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {/* 错误状态 */}
      {imageError && (
        <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
          <div className="text-gray-400 text-sm">加载失败</div>
        </div>
      )}

      {/* 图片：列表用缩略图；缓存命中靠 complete 补状态；外层常态比容器大一圈，缩放采样的边缘始终在裁剪区外，避免 GPU 重采样在边缘渗出白线 */}
      {!imageError && photo.url && (
        <div className="absolute -inset-1 transition-transform duration-500 ease-out group-hover:scale-105">
          <img
            ref={imgRef}
            key={photo.url}
            src={photo.url}
            alt={photo.title}
            decoding="async"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </div>
      )}

      {/* 悬停黑色蒙版 */}
      <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* 悬停遮罩 - 底部信息布局 */}
      {imageLoaded && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent"
        >
          {/* 底部信息区域 */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: isHovered ? 0 : 20, opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            className="absolute bottom-0 left-0 right-0 p-2"
          >
            {/* 文件名 */}
            <motion.h3
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: isHovered ? 0 : 10, opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="text-white font-medium text-md break-all w-[95%] line-clamp-1"
            >
              {photo.title}
            </motion.h3>

            {/* 文件信息 */}
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: isHovered ? 0 : 10, opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="text-gray-200 text-xs"
            >
              {photo.width} × {photo.height}
            </motion.p>

            {/* 标签 */}
            <p className="text-gray-400 text-sm line-clamp-1">{photo.description}</p>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
});

PhotoItem.displayName = 'PhotoItem';
