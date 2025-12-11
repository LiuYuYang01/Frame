import { AnimatePresence, motion } from 'framer-motion';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';
import type { RefObject } from 'react';
import type { Photo } from '@/types/app/home';

type ThumbnailButtonRefs = { current: (HTMLButtonElement | null)[] };

interface PhotoPreviewModalProps {
  show: boolean;
  selectedPhoto: Photo | null;
  currentPhotoIndex: number | null;
  photos: Photo[];
  thumbnails: string[];
  isImageLoading: boolean;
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
  isImageLoading,
  thumbnailRefs,
  thumbnailContainerRef,
  onClose,
  onPrevious,
  onNext,
  onSelectByIndex,
}: PhotoPreviewModalProps) => {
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
                {/* 图片信息 - 移动端 */}
                <div className="flex sm:hidden flex-col w-full lg:w-80 rounded-md bg-white/5 border border-white/10 text-white p-4 lg:p-5 gap-4">
                  <div className="h-32 rounded-md overflow-hidden bg-gray-800/60 border border-white/10 flex items-center justify-center text-sm text-white/70">
                    {/* 地图占位区域，可接入地图静态图 */}
                    <span className="tracking-wide">地图预览</span>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">文件名</span>
                      <span className="font-medium break-all line-clamp-1 max-w-[180px] text-right">
                        {selectedPhoto.title || '未命名'}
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
                        {selectedPhoto.description || '—'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 图片预览容器 */}
                <motion.div
                  key={currentPhotoIndex}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                  className="relative flex-1 rounded-md overflow-hidden"
                >
                  <div className="relative h-full w-full flex items-center justify-center">
                    {isImageLoading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                      </div>
                    )}

                    {/* 图片预览 */}
                    <div className="relative inline-block">
                      {/* 关闭按钮 */}
                      <button
                        className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 border border-white/20 cursor-pointer"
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

                      <img
                        src={selectedPhoto.url}
                        alt={selectedPhoto.title}
                        className="max-h-[72vh] rounded-md shadow-2xl object-contain border border-white/10 bg-black/30"
                      />

                      {/* 左右导航按钮 - 相对于图片定位 */}
                      {currentPhotoIndex > 0 && (
                        <button
                          className="flex justify-center items-center absolute left-4 top-1/2 z-20 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 border border-white/20 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPrevious();
                          }}
                        >
                          <IoChevronBack className="sm:w-8 sm:h-8 w-4 h-4 text-white" />
                        </button>
                      )}

                      {currentPhotoIndex < photos.length - 1 && (
                        <button
                          className="flex justify-center items-center absolute right-4 top-1/2 z-20 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 border border-white/20 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            onNext();
                          }}
                        >
                          <IoChevronForward className="sm:w-8 sm:h-8 w-4 h-4 text-white" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>

                {/* 图片信息 - 桌面端 */}
                <div className="hidden sm:flex flex-col w-full lg:w-80 rounded-md bg-white/5 border border-white/10 text-white p-4 lg:p-5 gap-4">
                  <div className="h-32 rounded-md overflow-hidden bg-gray-800/60 border border-white/10 flex items-center justify-center text-sm text-white/70">
                    {/* 地图占位区域，可接入地图静态图 */}
                    <span className="tracking-wide">地图预览</span>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-white/70">文件名</span>
                      <span className="font-medium break-all line-clamp-1 max-w-[180px] text-right">
                        {selectedPhoto.title || '未命名'}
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
                        {selectedPhoto.description || '—'}
                      </span>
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
                        <img src={url} alt={url} className="w-full h-full object-cover" />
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
