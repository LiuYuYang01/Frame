import { useState, useRef, useMemo, useCallback, memo, useEffect } from 'react';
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

// 瀑布流照片网格组件 - 基于滚动位置的虚拟滚动
export const VirtualizedPhotoGrid = memo(({ photos, onPhotoClick }: VirtualizedPhotoGridProps) => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const parentRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);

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
      if (parentRef.current) {
        setContainerHeight(parentRef.current.clientHeight);
      }
    };

    handleResize(); // 初始化
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 监听滚动事件
  useEffect(() => {
    const container = parentRef.current;
    if (!container) return;

    const handleScroll = () => {
      setScrollTop(container.scrollTop);
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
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

  // 计算可见的图片索引范围
  const visibleRange = useMemo(() => {
    const overscan = 500; // 上下各预渲染 500px
    const visibleTop = Math.max(0, scrollTop - overscan);
    const visibleBottom = scrollTop + containerHeight + overscan;

    const visibleIndices: number[] = [];
    masonryLayout.items.forEach((layout, index) => {
      const itemTop = layout.top;
      const itemBottom = layout.top + layout.height;

      // 判断是否在可视范围内
      if (itemBottom >= visibleTop && itemTop <= visibleBottom) {
        visibleIndices.push(index);
      }
    });

    return visibleIndices;
  }, [scrollTop, containerHeight, masonryLayout]);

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
        {visibleRange.map((index) => {
          const photo = photos[index];
          const layout = masonryLayout.items[index];

          if (!layout || !photo) return null;

          return (
            <div
              key={photo.id}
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
                index={index}
                hoveredId={hoveredId}
                onHoverStart={() => handleHoverStart(photo.id)}
                onHoverEnd={handleHoverEnd}
                onClick={() => onPhotoClick(photo)}
                width={layout.width}
                height={layout.height}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});

VirtualizedPhotoGrid.displayName = 'VirtualizedPhotoGrid';
