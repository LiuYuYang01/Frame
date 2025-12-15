import { useState, useRef, useMemo, useCallback, memo, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { Photo } from '@/types/app/home';
import { getOptimizedImageUrl } from '@/utils/imageOptimizer';

interface PhotoItemProps {
  photo: Photo;
  index: number;
  hoveredId: number | null;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onClick: () => void;
  width: number; // 实际渲染宽度
  height: number; // 实际渲染高度
}

// 单个照片组件 - 使用memo优化
export const PhotoItem = memo(
  ({ photo, index, hoveredId, onHoverStart, onHoverEnd, onClick, width, height }: PhotoItemProps) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [shouldLoad, setShouldLoad] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    // 生成优化后的图片URL
    const optimizedImageUrl = useMemo(() => {
      return getOptimizedImageUrl(photo.url, width, height);
    }, [photo.url, width, height]);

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

    // Intersection Observer 优化图片加载
    useEffect(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setShouldLoad(true);
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '50px' } // 提前50px开始加载
      );

      if (imgRef.current) {
        observer.observe(imgRef.current);
      }

      return () => observer.disconnect();
    }, []);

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
        {/* 占位符 */}
        {!imageLoaded && !imageError && (
          <div className="w-full h-full bg-gray-800 animate-pulse flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* 错误状态 */}
        {imageError && (
          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
            <div className="text-gray-400 text-sm">加载失败</div>
          </div>
        )}

        {/* 图片 */}
        {!imageError && (
          <img
            ref={imgRef}
            src={shouldLoad ? optimizedImageUrl : undefined}
            alt={photo.title}
            loading="lazy"
            decoding="async"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`w-full h-full object-cover transition-opacity duration-200 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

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
  }
);

PhotoItem.displayName = 'PhotoItem';
