import { useState, useRef, useMemo, useCallback, memo, useEffect } from 'react';
import type { Photo } from '@/types/app/home';
import { PhotoItem } from '../PhotoItem';

interface VirtualizedPhotoGridProps {
  photos: Photo[];
  onPhotoClick: (photo: Photo) => void;
  onReachEnd?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
}

interface MasonryLayout {
  top: number;
  left: number;
  height: number;
  width: number;
}

export const VirtualizedPhotoGrid = memo(({ photos, onPhotoClick, onReachEnd, hasMore = false, isLoadingMore = false }: VirtualizedPhotoGridProps) => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const parentRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(0);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  const masonryConfig = useMemo(() => {
    const minColumnWidth = 270;
    const gap = 4;
    const containerWidth = windowWidth;
    const columns = Math.max(2, Math.floor((containerWidth + gap) / (minColumnWidth + gap)));
    const itemWidth = (containerWidth - (columns - 1) * gap) / columns;

    return {
      columns,
      itemWidth,
      gap,
      containerWidth,
    };
  }, [windowWidth]);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      if (parentRef.current) {
        setContainerHeight(parentRef.current.clientHeight);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const container = parentRef.current;
    if (!container) return;

    const handleScroll = () => {
      const currentScrollTop = container.scrollTop;
      setScrollTop(currentScrollTop);

      if (!onReachEnd || !hasMore || isLoadingMore) return;

      const distanceToBottom = container.scrollHeight - currentScrollTop - container.clientHeight;
      if (distanceToBottom < 600) {
        onReachEnd();
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [onReachEnd, hasMore, isLoadingMore]);

  const masonryLayout = useMemo(() => {
    const { columns, itemWidth, gap } = masonryConfig;
    const columnHeights = new Array(columns).fill(0);
    const layout: MasonryLayout[] = [];

    photos.forEach((photo) => {
      const aspectRatio = photo.height / photo.width;
      const itemHeight = itemWidth * aspectRatio;
      const shortestColumnIndex = columnHeights.indexOf(Math.min(...columnHeights));
      const left = shortestColumnIndex * (itemWidth + gap);
      const top = columnHeights[shortestColumnIndex];

      layout.push({
        top,
        left,
        height: itemHeight,
        width: itemWidth,
      });

      columnHeights[shortestColumnIndex] += itemHeight + gap;
    });

    return {
      items: layout,
      totalHeight: Math.max(...columnHeights, 0),
    };
  }, [photos, masonryConfig]);

  const visibleRange = useMemo(() => {
    const overscan = 500;
    const visibleTop = Math.max(0, scrollTop - overscan);
    const visibleBottom = scrollTop + containerHeight + overscan;

    const visibleIndices: number[] = [];
    masonryLayout.items.forEach((layout, index) => {
      const itemTop = layout.top;
      const itemBottom = layout.top + layout.height;

      if (itemBottom >= visibleTop && itemTop <= visibleBottom) {
        visibleIndices.push(index);
      }
    });

    return visibleIndices;
  }, [scrollTop, containerHeight, masonryLayout]);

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
          height: `${masonryLayout.totalHeight + (hasMore || isLoadingMore ? 80 : 0)}px`,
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
              key={`${photo.id}-${index}`}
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
              />
            </div>
          );
        })}
      </div>

      {isLoadingMore && (
        <div className="flex justify-center py-6">
          <div className="w-8 h-8 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
});

VirtualizedPhotoGrid.displayName = 'VirtualizedPhotoGrid';
