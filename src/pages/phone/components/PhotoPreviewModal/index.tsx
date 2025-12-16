import { AnimatePresence, motion } from 'framer-motion';
import { IoChevronBack, IoChevronDown, IoChevronForward } from 'react-icons/io5';
import { useEffect, useState, useMemo, useRef } from 'react';
import type { RefObject } from 'react';
import type { Photo } from '@/types/app/home';
import { getOptimizedImageUrl } from '@/utils/imageOptimizer';

type ThumbnailButtonRefs = { current: (HTMLButtonElement | null)[] };

interface PhotoPreviewModalProps {
  show: boolean;
  selectedPhoto: Photo | null;
  currentPhotoIndex: number | null;
  photos: Photo[];
  thumbnails: string[];
  thumbnailRefs: ThumbnailButtonRefs;
  thumbnailContainerRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSelectByIndex: (index: number) => void;
}

const PhotoPreviewModal = ({
  show,
  selectedPhoto,
  currentPhotoIndex,
  photos,
  thumbnails,
  thumbnailRefs,
  thumbnailContainerRef,
  onClose,
  onPrevious,
  onNext,
  onSelectByIndex,
}: PhotoPreviewModalProps) => {
  const [isInfoCollapsed, setIsInfoCollapsed] = useState(true);
  const [isPreviewLoading, setIsPreviewLoading] = useState(true);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [isHoveringImage, setIsHoveringImage] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // 触摸滑动相关状态
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchStartTimeRef = useRef<number | null>(null);

  // 计算当前切换方向
  const direction = useMemo(() => {
    if (currentPhotoIndex === null || prevIndex === null) {
      return 0;
    }
    const diff = currentPhotoIndex - prevIndex;
    return diff > 0 ? 1 : diff < 0 ? -1 : 0;
  }, [currentPhotoIndex, prevIndex]);

  // 计算预览图片的优化URL
  // max-h-[72vh] 表示最大高度为视口高度的72%，假设宽度约为1200px（根据实际显示区域）
  const optimizedPreviewUrl = useMemo(() => {
    if (!selectedPhoto) return '';
    // 根据图片的宽高比和显示区域计算优化尺寸
    // 假设显示区域最大宽度为1200px，高度为视口高度的72%（约800px）
    const maxDisplayWidth = 1200;
    const maxDisplayHeight = typeof window !== 'undefined' ? window.innerHeight * 0.72 : 800;

    // 根据图片宽高比计算实际显示尺寸
    const aspectRatio = selectedPhoto.height / selectedPhoto.width;
    let displayWidth = maxDisplayWidth;
    let displayHeight = displayWidth * aspectRatio;

    // 如果计算出的高度超过最大高度，则按高度缩放
    if (displayHeight > maxDisplayHeight) {
      displayHeight = maxDisplayHeight;
      displayWidth = displayHeight / aspectRatio;
    }

    return getOptimizedImageUrl(selectedPhoto.url, Math.ceil(displayWidth), Math.ceil(displayHeight));
  }, [selectedPhoto]);

  // 预加载相邻图片
  useEffect(() => {
    if (currentPhotoIndex === null || photos.length === 0) return;

    const preloadImages = [];

    // 预加载下一张
    if (currentPhotoIndex < photos.length - 1) {
      const nextPhoto = photos[currentPhotoIndex + 1];
      const maxDisplayWidth = 1200;
      const maxDisplayHeight = typeof window !== 'undefined' ? window.innerHeight * 0.72 : 800;
      const aspectRatio = nextPhoto.height / nextPhoto.width;
      let displayWidth = maxDisplayWidth;
      let displayHeight = displayWidth * aspectRatio;
      if (displayHeight > maxDisplayHeight) {
        displayHeight = maxDisplayHeight;
        displayWidth = displayHeight / aspectRatio;
      }
      const nextUrl = getOptimizedImageUrl(nextPhoto.url, Math.ceil(displayWidth), Math.ceil(displayHeight));
      preloadImages.push(nextUrl);
    }

    // 预加载上一张
    if (currentPhotoIndex > 0) {
      const prevPhoto = photos[currentPhotoIndex - 1];
      const maxDisplayWidth = 1200;
      const maxDisplayHeight = typeof window !== 'undefined' ? window.innerHeight * 0.72 : 800;
      const aspectRatio = prevPhoto.height / prevPhoto.width;
      let displayWidth = maxDisplayWidth;
      let displayHeight = displayWidth * aspectRatio;
      if (displayHeight > maxDisplayHeight) {
        displayHeight = maxDisplayHeight;
        displayWidth = displayHeight / aspectRatio;
      }
      const prevUrl = getOptimizedImageUrl(prevPhoto.url, Math.ceil(displayWidth), Math.ceil(displayHeight));
      preloadImages.push(prevUrl);
    }

    // 预加载图片
    preloadImages.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, [currentPhotoIndex, photos]);

  // 更新 prevIndex 并设置加载状态
  useEffect(() => {
    if (currentPhotoIndex !== null) {
      setPrevIndex(currentPhotoIndex);
    }

    if (selectedPhoto?.url) {
      setIsPreviewLoading(true);
    }
  }, [currentPhotoIndex, selectedPhoto?.url]);

  // 触摸事件处理函数
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    touchStartTimeRef.current = Date.now();
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    // 阻止默认滚动行为，避免与页面滚动冲突
    if (touchStartRef.current) {
      const touch = e.touches[0];
      const deltaX = Math.abs(touch.clientX - touchStartRef.current.x);
      const deltaY = Math.abs(touch.clientY - touchStartRef.current.y);

      // 如果是水平滑动，阻止垂直滚动
      if (deltaX > deltaY && deltaX > 10) {
        e.preventDefault();
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || touchStartTimeRef.current === null || currentPhotoIndex === null) {
      return;
    }

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    const deltaTime = Date.now() - touchStartTimeRef.current;
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);

    // 滑动阈值：水平滑动距离大于50px，且水平滑动距离大于垂直滑动距离的2倍
    // 或者快速滑动（时间小于300ms且距离大于30px）
    const isHorizontalSwipe = absDeltaX > absDeltaY * 2;
    const isQuickSwipe = deltaTime < 300 && absDeltaX > 30;
    const isLongSwipe = absDeltaX > 50;

    if ((isHorizontalSwipe && isLongSwipe) || (isHorizontalSwipe && isQuickSwipe)) {
      if (deltaX > 0) {
        // 向右滑动，显示上一张
        if (currentPhotoIndex > 0) {
          onPrevious();
        }
      } else {
        // 向左滑动，显示下一张
        if (currentPhotoIndex < photos.length - 1) {
          onNext();
        }
      }
    }

    // 重置触摸状态
    touchStartRef.current = null;
    touchStartTimeRef.current = null;
  };

  return (
    <AnimatePresence>
      {show && selectedPhoto && currentPhotoIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 backdrop-blur-2xl bg-black/70 flex items-start justify-center z-50 p-3 sm:p-4 md:p-6 lg:p-8 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="relative w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-3">
              <div className="flex flex-col lg:flex-row gap-3">
                {/* 图片预览容器 */}
                <div className="relative flex-1 rounded-md overflow-hidden">
                  <div
                    className="relative h-full w-full flex items-center justify-center touch-none"
                    onMouseEnter={() => setIsHoveringImage(true)}
                    onMouseLeave={() => setIsHoveringImage(false)}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                  >
                    {/* 关闭按钮 */}
                    <button
                      className="absolute top-4 right-4 z-30 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 border border-white/20 cursor-pointer"
                      onClick={onClose}
                    >
                      <svg
                        className="sm:w-6 sm:h-6 w-4 h-4 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>

                    {/* 图片预览 - 使用 AnimatePresence 实现流畅切换 */}
                    <AnimatePresence mode="wait">
                      {selectedPhoto && currentPhotoIndex !== null && (
                        <motion.div
                          key={currentPhotoIndex}
                          initial={{
                            opacity: 0,
                            x: direction === 1 ? 50 : direction === -1 ? -50 : 0,
                            scale: 0.95,
                          }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={{
                            opacity: 0,
                            x: direction === 1 ? -50 : direction === -1 ? 50 : 0,
                            scale: 0.95,
                          }}
                          transition={{
                            duration: 0.3,
                            ease: [0.4, 0, 0.2, 1],
                          }}
                          className="relative inline-block"
                        >
                          {/* 加载状态 */}
                          <AnimatePresence>
                            {isPreviewLoading && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="absolute inset-0 flex items-center justify-center bg-black/50 z-20 rounded-md"
                              >
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <img
                            ref={imageRef}
                            src={optimizedPreviewUrl}
                            alt={selectedPhoto.name}
                            loading="eager"
                            decoding="async"
                            className="max-h-[72vh] rounded-md shadow-2xl object-contain border border-white/10 bg-black/30 cursor-pointer"
                            onLoad={() => {
                              setIsPreviewLoading(false);
                            }}
                            onError={() => {
                              setIsPreviewLoading(false);
                            }}
                            style={{
                              opacity: isPreviewLoading ? 0 : 1,
                              transition: 'opacity 0.2s ease-in-out',
                            }}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* 左右导航按钮 - 相对于图片定位 */}
                    {currentPhotoIndex !== null && currentPhotoIndex > 0 && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: isHoveringImage ? 1 : 0, scale: 1 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="flex justify-center items-center absolute left-4 top-1/2 z-20 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 border border-white/20 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPrevious();
                        }}
                      >
                        <IoChevronBack className="sm:w-8 sm:h-8 w-4 h-4 text-white" />
                      </motion.button>
                    )}

                    {currentPhotoIndex !== null && currentPhotoIndex < photos.length - 1 && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: isHoveringImage ? 1 : 0, scale: 1 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="flex justify-center items-center absolute right-4 top-1/2 z-20 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 border border-white/20 cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNext();
                        }}
                      >
                        <IoChevronForward className="sm:w-8 sm:h-8 w-4 h-4 text-white" />
                      </motion.button>
                    )}
                  </div>
                </div>

                {/* 图片信息 - 桌面端 */}
                <div className="flex flex-col w-full lg:w-80 rounded-md bg-white/5 border border-white/10 text-white p-4 lg:p-5 gap-4">
                  <button
                    className="lg:hidden flex items-center justify-between text-sm font-medium text-white/80 cursor-pointer"
                    onClick={() => setIsInfoCollapsed((prev) => !prev)}
                    aria-expanded={!isInfoCollapsed}
                  >
                    <span>图片信息</span>
                    <span className="flex items-center gap-1 text-xs text-white/60">
                      {isInfoCollapsed ? '展开' : '收起'}
                      <IoChevronDown
                        className={`transition-transform duration-200 ${isInfoCollapsed ? '' : 'rotate-180'}`}
                      />
                    </span>
                  </button>

                  <div className={`${isInfoCollapsed ? 'hidden' : 'flex'} lg:flex flex-col gap-4`}>
                    <div className="h-32 rounded-md overflow-hidden bg-gray-800/60 border border-white/10 flex items-center justify-center text-sm text-white/70">
                      {/* 地图占位区域，可接入地图静态图 */}
                      <span className="tracking-wide">地图预览</span>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-white/70">文件名</span>
                        <span className="font-medium break-all line-clamp-1 max-w-[180px] text-right">
                          {selectedPhoto.name || '未命名'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-white/70">分辨率</span>
                        <span className="font-medium">
                          {selectedPhoto.width} × {selectedPhoto.height}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-white/70">创建时间</span>
                        <span className="font-medium text-right max-w-[180px] line-clamp-1">
                          {selectedPhoto.create_time || '—'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-white/70">当前图片</span>
                        <span className="font-medium">
                          {currentPhotoIndex + 1} / {photos.length}
                        </span>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-white/70">图片介绍</span>
                        <span className="font-medium pt-2 line-clamp-6 text-gray-500">
                          {selectedPhoto.description || '暂无介绍......'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 底部缩略图 */}
              <div
                ref={thumbnailContainerRef}
                className="rounded-md bg-white/5 border border-white/10 p-3 overflow-x-auto scrollbar-thin scrollbar-thumb-white/20"
              >
                <div className="flex items-center gap-3 min-w-max">
                  {thumbnails.map((url, index) => {
                    const isActive = index === currentPhotoIndex;
                    return (
                      <button
                        key={index}
                        ref={(el) => {
                          thumbnailRefs.current[index] = el;
                        }}
                        className={`relative w-[124px] h-[124px] rounded-md overflow-hidden border-2 transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'border-blue-400 shadow-[0_0_10px_5px_rgba(59,130,246,0.3)]'
                            : 'border-white/10 hover:border-white/30'
                        }`}
                        onClick={() => onSelectByIndex(index)}
                      >
                        <img
                          loading="lazy"
                          decoding="async"
                          src={url}
                          alt={url}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PhotoPreviewModal;
