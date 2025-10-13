import { useState, useCallback, useEffect } from 'react';
import type { Photo } from '@/types/app/home';
import { photoList } from './data';
import { VirtualizedPhotoGrid } from './components/VirtualizedPhotoGrid';
import { PhotoInfoPanel } from './components/PhotoInfoPanel';

export default () => {
  const [photos] = useState<Photo[]>(photoList);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // 处理图片点击
  const handlePhotoClick = useCallback((photo: Photo) => {
    setSelectedPhoto(photo);
    setIsDrawerOpen(true);
  }, []);

  // 切换到上一张图片
  const handlePrevious = useCallback(() => {
    if (!selectedPhoto) return;
    const currentIndex = photos.findIndex((p) => p.id === selectedPhoto.id);
    if (currentIndex > 0) {
      setSelectedPhoto(photos[currentIndex - 1]);
    }
  }, [selectedPhoto, photos]);

  // 切换到下一张图片
  const handleNext = useCallback(() => {
    if (!selectedPhoto) return;
    const currentIndex = photos.findIndex((p) => p.id === selectedPhoto.id);
    if (currentIndex < photos.length - 1) {
      setSelectedPhoto(photos[currentIndex + 1]);
    }
  }, [selectedPhoto, photos]);

  // 处理抽屉状态变化
  const handleDrawerChange = useCallback((isOpen: boolean) => {
    setIsDrawerOpen(isOpen);
    if (!isOpen) {
      setTimeout(() => {
        setSelectedPhoto(null);
      }, 300); // 等待动画完成
    }
  }, []);

  // 键盘快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isDrawerOpen) return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          handlePrevious();
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleNext();
          break;
        case 'Escape':
          e.preventDefault();
          setIsDrawerOpen(false);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, handlePrevious, handleNext]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {/* 照片墙 */}
      <VirtualizedPhotoGrid photos={photos} onPhotoClick={handlePhotoClick} />

      {/* 图片信息面板 */}
      <PhotoInfoPanel
        photo={selectedPhoto}
        isOpen={isDrawerOpen}
        onOpenChange={handleDrawerChange}
        allPhotos={photos}
        onPrevious={handlePrevious}
        onNext={handleNext}
      />
    </div>
  );
};
