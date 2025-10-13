import { memo } from 'react';
import { Drawer, DrawerContent, DrawerHeader, DrawerBody } from '@heroui/react';
import type { Photo } from '@/types/app/home';

interface PhotoInfoPanelProps {
  photo: Photo | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  allPhotos: Photo[];
  onPrevious: () => void;
  onNext: () => void;
}

// 图片信息面板组件
export const PhotoInfoPanel = memo(
  ({ photo, isOpen, onOpenChange, allPhotos, onPrevious, onNext }: PhotoInfoPanelProps) => {
    if (!photo) return null;

    const currentIndex = allPhotos.findIndex((p) => p.id === photo.id);
    const hasPrevious = currentIndex > 0;
    const hasNext = currentIndex < allPhotos.length - 1;

    return (
      <Drawer isOpen={isOpen} placement="right" onOpenChange={onOpenChange} hideCloseButton size="md">
        <DrawerContent className="bg-gray-900/85 backdrop-blur-md border-l border-gray-700">
          {(onClose) => (
            <>
              <DrawerHeader className="flex flex-col gap-1 px-6 pt-6 pb-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-white">{photo.title}</h2>
                  <button
                    onClick={onClose}
                    className="p-[2px] rounded-sm text-gray-400 hover:text-blue-500 hover:bg-[#414851] transition-colors cursor-pointer"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-gray-300 text-sm">
                  {photo.format} • {photo.width} × {photo.height} • {photo.size}
                </p>
              </DrawerHeader>

              <DrawerBody className="px-6 pb-6">
                {/* 图片预览 */}
                <div className="group mb-6 relative">
                  <img src={photo.src} alt={photo.title} className="w-full h-64 object-cover rounded-lg" />

                  {/* 左右切换按钮 */}
                  <div className="group-hover:opacity-100 opacity-0 absolute inset-y-0 left-0 right-0 flex items-center justify-between px-2 transition-opacity">
                    <button
                      onClick={onPrevious}
                      disabled={!hasPrevious}
                      className={`p-2 rounded-full transition-all cursor-pointer ${
                        hasPrevious
                          ? 'bg-black/50 hover:bg-black/70 text-white'
                          : 'bg-black/20 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    <button
                      onClick={onNext}
                      disabled={!hasNext}
                      className={`p-2 rounded-full transition-all cursor-pointer ${
                        hasNext
                          ? 'bg-black/50 hover:bg-black/70 text-white'
                          : 'bg-black/20 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>

                  {/* 图片计数器 */}
                  <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm">
                    {currentIndex + 1} / {allPhotos.length}
                  </div>
                </div>

                {/* 基本信息 */}
                <div className="space-y-4">
                  {/* 拍摄日期 */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">拍摄日期</h3>
                    <p className="text-white">{photo.date}</p>
                  </div>

                  {/* 标签 */}
                  {photo.tags && photo.tags.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">标签</h3>
                      <div className="flex flex-wrap gap-2">
                        {photo.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="text-white text-xs bg-white/30 backdrop-blur-md px-3 py-1.5 rounded-full font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 图片链接 */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">图片链接</h3>
                    <div className="bg-gray-800 p-3 rounded-lg">
                      <p
                        className="text-gray-300 text-xs hover:text-blue-500 cursor-pointer break-all transition-colors duration-200"
                        onClick={() => window.open(photo.src, '_blank')}
                      >
                        {photo.src}
                      </p>
                    </div>
                  </div>
                </div>
              </DrawerBody>
            </>
          )}
        </DrawerContent>
      </Drawer>
    );
  }
);

PhotoInfoPanel.displayName = 'PhotoInfoPanel';
