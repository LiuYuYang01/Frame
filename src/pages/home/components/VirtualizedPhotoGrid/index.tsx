import { useState, useRef, useMemo, useCallback, memo, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { Photo } from '@/types/app/home';
import { PhotoItem } from '../PhotoItem';

interface VirtualizedPhotoGridProps {
  photos: Photo[];
  onPhotoClick: (photo: Photo) => void;
}

interface MasonryLayout {
  top: number;
  left: number;
  height: number;
  width: number;
}

// 虚拟滚动组件 - 使用 @tanstack/react-virtual 优化
export const VirtualizedPhotoGrid = memo(({ photos, onPhotoClick }: VirtualizedPhotoGridProps) => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const parentRef = useRef<HTMLDivElement>(null);

  // 瀑布流配置
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  const masonryConfig = useMemo(() => {
    const minColumnWidth = 270; // 最小列宽
    const gap = 4; // 间隙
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

  // 预计算所有图片的瀑布流布局
  const masonryLayout = useMemo(() => {
    const { columns, itemWidth, gap } = masonryConfig;
    const columnHeights = new Array(columns).fill(0);
    const layout: MasonryLayout[] = [];

    photos.forEach((photo) => {
      const aspectRatio = photo.height / photo.width;
      const itemHeight = itemWidth * aspectRatio;

      // 找到最短的列
      const shortestColumnIndex = columnHeights.indexOf(Math.min(...columnHeights));

      // 计算位置
      const left = shortestColumnIndex * (itemWidth + gap);
      const top = columnHeights[shortestColumnIndex];

      layout.push({
        top,
        left,
        height: itemHeight,
        width: itemWidth,
      });

      // 更新列高度
      columnHeights[shortestColumnIndex] += itemHeight + gap;
    });

    return {
      items: layout,
      totalHeight: Math.max(...columnHeights),
    };
  }, [photos, masonryConfig]);

  // 使用 @tanstack/react-virtual 创建虚拟滚动器
  const virtualizer = useVirtualizer({
    count: photos.length,
    getScrollElement: () => parentRef.current,
    estimateSize: useCallback((index: number) => masonryLayout.items[index]?.height || 300, [masonryLayout]),
    overscan: 5, // 预渲染5个项目
    // 自定义测量逻辑
    measureElement:
      typeof window !== 'undefined' && navigator.userAgent.indexOf('Firefox') === -1
        ? (element) => element.getBoundingClientRect().height
        : undefined,
  });

  // 获取虚拟项目
  const virtualItems = virtualizer.getVirtualItems();

  // 优化hover处理
  const handleHoverStart = useCallback((id: number) => {
    setHoveredId(id);
  }, []);

  const handleHoverEnd = useCallback(() => {
    setHoveredId(null);
  }, []);

  return (
    <div ref={parentRef} className="w-full h-screen py-1 overflow-auto virtual-scroll-container">
      <div
        style={{
          height: `${masonryLayout.totalHeight}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {virtualItems.map((virtualItem) => {
          const photo = photos[virtualItem.index];
          const layout = masonryLayout.items[virtualItem.index];

          if (!layout || !photo) return null;

          return (
            <div
              key={photo.id}
              data-index={virtualItem.index}
              ref={virtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                transform: `translateX(${layout.left}px) translateY(${layout.top}px)`,
                width: `${layout.width}px`,
                height: `${layout.height}px`,
              }}
            >
              <PhotoItem
                photo={photo}
                index={virtualItem.index}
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
