import { useState, useRef, useMemo, useCallback, memo, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { Photo } from '@/types/app/home';
import { ProgressiveImage } from '@/components/ProgressiveImage';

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
  const containerRef = useRef<HTMLDivElement>(null);

  // 缓存图片加载处理函数
  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
  }, []);

  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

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
          ? '0 20px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)'
          : '0 4px 8px rgba(0, 0, 0, 0.1)',
      }}
    >
      {/* 渐进式加载图片 */}
      <ProgressiveImage
        src={photo.url}
        alt={photo.title}
        onLoad={handleImageLoad}
        onError={handleImageError}
        loading="lazy"
      />

      {/* 悬停遮罩 - 底部信息布局 */}
      {imageLoaded && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"
        >
          {/* 底部信息区域 */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: isHovered ? 0 : 20, opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.4, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            className="absolute bottom-0 left-0 right-0 p-4"
          >
            {/* 文件名 */}
            <motion.h3
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: isHovered ? 0 : 10, opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="text-white font-bold text-lg mb-2 break-all w-[95%] line-clamp-1"
            >
              {photo.title}
            </motion.h3>

            {/* 文件信息 */}
            <motion.p
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: isHovered ? 0 : 10, opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="text-gray-200 text-sm mb-1"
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
