import { useState, useEffect, useRef, memo } from 'react';

interface ProgressiveImageProps {
  src: string;
  alt: string;
  className?: string;
  onLoad?: () => void;
  onError?: () => void;
  loading?: 'lazy' | 'eager';
  style?: React.CSSProperties;
  objectFit?: 'cover' | 'contain';
}

/**
 * 渐进式图片加载组件
 * 使用CSS blur filter实现从模糊到清晰的过渡效果
 */
export const ProgressiveImage = memo(({
  src,
  alt,
  className = '',
  onLoad,
  onError,
  loading = 'lazy',
  style,
  objectFit = 'cover',
}: ProgressiveImageProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [error, setError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!src) return;

    // 重置状态
    setImageLoaded(false);
    setError(false);

    // 预加载图片
    const img = new Image();
    img.src = src;
    img.onload = () => {
      setImageLoaded(true);
      onLoad?.();
    };
    img.onerror = () => {
      setError(true);
      onError?.();
    };

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [src, onLoad, onError]);

  if (error) {
    return (
      <div className={`w-full h-full bg-gray-800 flex items-center justify-center ${className}`}>
        <div className="text-gray-400 text-sm">加载失败</div>
      </div>
    );
  }

  return (
    <div 
      className={`relative ${objectFit === 'cover' ? 'w-full h-full' : ''} ${className}`} 
      style={objectFit === 'cover' ? undefined : style}
    >
      {/* 背景色占位 */}
      {objectFit === 'cover' && <div className="absolute inset-0 bg-gray-800" />}

      {/* 图片 - 从模糊到清晰的过渡 */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        className={objectFit === 'cover' ? 'absolute inset-0 w-full h-full object-cover' : 'block'}
        style={{
          filter: imageLoaded ? 'blur(0px)' : 'blur(20px)',
          opacity: imageLoaded ? 1 : 0.5,
          transform: imageLoaded ? 'scale(1)' : 'scale(1.05)',
          transition: 'filter 0.8s ease-out, opacity 0.8s ease-out, transform 0.8s ease-out',
          objectFit: objectFit,
          ...(objectFit === 'contain' ? style : {}),
        }}
      />
    </div>
  );
});

ProgressiveImage.displayName = 'ProgressiveImage';

