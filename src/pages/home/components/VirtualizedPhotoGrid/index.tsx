import { useState, useRef, useMemo, useCallback, memo, useEffect } from 'react';
import { type Photo } from '@/types/app/home';
import { PhotoItem } from '../PhotoItem';

interface VirtualizedPhotoGridProps {
  photos: Photo[];
  onPhotoClick: (photo: Photo) => void;
}

// 虚拟滚动组件
export const VirtualizedPhotoGrid = memo(({ photos, onPhotoClick }: VirtualizedPhotoGridProps) => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });
  const scrollTimeoutRef = useRef<number | null>(null);
  const lastScrollTopRef = useRef(0);
  const lastVisibleRangeRef = useRef({ start: 0, end: 20 });

  // 瀑布流配置
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  const masonryConfig = useMemo(() => {
    const minColumnWidth = 270; // 最小列宽
    const gap = 4; // 减小间隙
    const containerWidth = windowWidth;

    // 根据最小列宽计算能放下的列数，移动端至少 2 列
    const columns = Math.max(2, Math.floor((containerWidth + gap) / (minColumnWidth + gap)));

    // 计算实际图片宽度，填满整个空间
    const itemWidth = (containerWidth - (columns - 1) * gap) / columns;

    return {
      columns,
      itemWidth,
      gap,
      containerWidth,
    };
  }, [windowWidth]);

  // 监听窗口大小变化
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 获取可见的图片 - 添加预加载范围
  const visiblePhotos = useMemo(() => {
    const buffer = 5; // 预加载缓冲区
    const start = Math.max(0, visibleRange.start - buffer);
    const end = Math.min(photos.length, visibleRange.end + buffer);
    return photos.slice(start, end);
  }, [photos, visibleRange]);

  // 瀑布流布局计算
  const [masonryLayout, setMasonryLayout] = useState<Array<{ top: number; left: number; height: number }>>([]);
  const [containerHeight, setContainerHeight] = useState(0);

  useEffect(() => {
    if (visiblePhotos.length === 0) return;

    const { columns, itemWidth, gap } = masonryConfig;
    const columnHeights = new Array(columns).fill(0);
    const layout: Array<{ top: number; left: number; height: number }> = [];

    // 计算所有可见图片的布局
    visiblePhotos.forEach((photo, index) => {
      const actualIndex = visibleRange.start + index;
      const aspectRatio = photo.height / photo.width;
      const itemHeight = itemWidth * aspectRatio;

      // 找到最短的列
      const shortestColumnIndex = columnHeights.indexOf(Math.min(...columnHeights));

      // 计算位置
      const left = shortestColumnIndex * (itemWidth + gap);
      const top = columnHeights[shortestColumnIndex];

      layout[actualIndex] = { top, left, height: itemHeight };

      // 更新列高度
      columnHeights[shortestColumnIndex] += itemHeight + gap;
    });

    setMasonryLayout((prev) => {
      const newLayout = [...prev];
      layout.forEach((item, index) => {
        if (item) newLayout[index] = item;
      });
      return newLayout;
    });

    setContainerHeight(Math.max(...columnHeights));
  }, [visiblePhotos, visibleRange, masonryConfig]);

  // 优化的滚动处理 - 使用 RAF 和更智能的更新策略
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const scrollTop = e.currentTarget.scrollTop;

      // 如果滚动距离变化很小，跳过更新
      if (Math.abs(scrollTop - lastScrollTopRef.current) < 10) {
        return;
      }

      lastScrollTopRef.current = scrollTop;

      if (scrollTimeoutRef.current) {
        cancelAnimationFrame(scrollTimeoutRef.current);
      }

      scrollTimeoutRef.current = requestAnimationFrame(() => {
        const viewportHeight = e.currentTarget.clientHeight;
        const buffer = 200; // 缓冲区

        // 简单的范围计算，基于滚动位置
        const start = Math.max(0, Math.floor(scrollTop / 300) * masonryConfig.columns - buffer / 300);
        const end = Math.min(
          photos.length,
          Math.ceil((scrollTop + viewportHeight) / 300) * masonryConfig.columns + buffer / 300
        );

        const newRange = { start, end };

        // 只有当范围真正改变时才更新状态
        if (
          newRange.start !== lastVisibleRangeRef.current.start ||
          newRange.end !== lastVisibleRangeRef.current.end
        ) {
          lastVisibleRangeRef.current = newRange;
          setVisibleRange(newRange);
        }
      });
    },
    [masonryConfig, photos.length]
  );

  // 预加载图片
  useEffect(() => {
    const preloadImages = () => {
      visiblePhotos.forEach((photo) => {
        const img = new Image();
        img.src = photo.src;
      });
    };

    preloadImages();
  }, [visiblePhotos]);

  // 优化hover处理
  const handleHoverStart = useCallback((id: number) => {
    setHoveredId(id);
  }, []);

  const handleHoverEnd = useCallback(() => {
    setHoveredId(null);
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-screen py-1 overflow-auto virtual-scroll-container"
      onScroll={handleScroll}
    >
      <div style={{ height: containerHeight, position: 'relative' }}>
        {visiblePhotos.map((photo, index) => {
          const actualIndex = visibleRange.start + index;
          const layout = masonryLayout[actualIndex];

          if (!layout) return null;

          return (
            <div
              key={photo.id}
              style={{
                position: 'absolute',
                top: layout.top,
                left: layout.left,
                width: masonryConfig.itemWidth,
                height: layout.height,
              }}
            >
              <PhotoItem
                photo={photo}
                index={actualIndex}
                hoveredId={hoveredId}
                onHoverStart={() => handleHoverStart(photo.id)}
                onHoverEnd={handleHoverEnd}
                onClick={() => onPhotoClick(photo)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});

VirtualizedPhotoGrid.displayName = 'VirtualizedPhotoGrid';
