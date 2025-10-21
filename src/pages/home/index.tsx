import { useState, useCallback, useEffect } from 'react';
import type { Photo } from '@/types/app/home';
import type { Cate } from '@/types/app/album';
import { VirtualizedPhotoGrid } from './components/VirtualizedPhotoGrid';
import { PhotoInfoPanel } from './components/PhotoInfoPanel';
import { AlbumGrid } from './components/AlbumGrid';
import { getAlbumCatePagingAPI, getImagesByAlbumIdAPI } from '@/api/album';
import { mapApiPhotosWithDimensions } from '@/utils/photoMapper';
import { motion } from 'framer-motion';

export default () => {
  const [albums, setAlbums] = useState<Cate[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<Cate | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 获取相册列表
  const getAlbumList = async () => {
    try {
      setIsLoading(true);
      const { data } = await getAlbumCatePagingAPI(1, 100);
      const albumList = data.result || [];

      // 在列表开头添加一个"全部"相册
      const allAlbum: Cate = {
        id: 0,
        name: '全部',
        cover: albumList[0]?.cover || '', // 使用第一个相册的封面，如果没有则为空
        images: [],
        count: albumList.reduce((sum, album) => sum + (album.count || 0), 0), // 计算所有照片总数
      };

      setAlbums([allAlbum, ...albumList]);
    } catch (error) {
      console.error('获取相册列表失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 获取指定相册的照片
  const getAlbumPhotoList = async (albumId: number) => {
    try {
      setIsLoading(true);
      const { data } = await getImagesByAlbumIdAPI(albumId, 1, 100);
      // 将API返回的照片转换为展示格式，并加载真实尺寸
      const displayPhotos = await mapApiPhotosWithDimensions(data.result || []);
      setPhotos(displayPhotos);
    } catch (error) {
      console.error('获取相册照片失败:', error);
      setPhotos([]);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理相册点击
  const handleAlbumClick = useCallback((album: Cate) => {
    setSelectedAlbum(album);
    if (album.id !== undefined) {
      getAlbumPhotoList(album.id);
    }
  }, []);

  // 返回相册列表
  const handleBackToAlbums = useCallback(() => {
    setSelectedAlbum(null);
    setPhotos([]);
    setSelectedPhoto(null);
  }, []);

  useEffect(() => {
    getAlbumList();
  }, []);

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
      {/* 加载状态 */}
      {isLoading && (
        <div className="fixed inset-0 bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-2xl p-8 flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="text-white text-lg">加载中...</div>
          </div>
        </div>
      )}

      {/* 返回按钮 - 在查看相册照片时显示 */}
      {selectedAlbum && (
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          onClick={handleBackToAlbums}
          className="fixed top-8 left-8 z-40 flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-6 py-3 rounded-full transition-all duration-300 border border-white/20 group cursor-pointer"
        >
          <svg
            className="w-5 h-5 transition-transform group-hover:-translate-x-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          {/* <span className="font-medium">返回相册列表</span> */}
          <span className="hidden md:inline font-medium">返回相册列表</span>
        </motion.button>
      )}

      {/* 相册标题 - 在查看相册照片时显示 */}
      {selectedAlbum && photos.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-7 left-1/2 -translate-x-1/2 z-40 bg-white/10 backdrop-blur-md px-8 py-3 rounded-full border border-white/20"
        >
          <div className="flex items-center gap-3">
            <h2 className="text-white text-xl font-bold">{selectedAlbum.name}</h2>
            <span className="text-gray-300 text-sm">{photos.length} 张照片</span>
          </div>
        </motion.div>
      )}

      {/* 条件渲染：相册列表或照片墙 */}
      {!selectedAlbum ? (
        <AlbumGrid albums={albums} onAlbumClick={handleAlbumClick} />
      ) : (
        <>
          {photos.length === 0 && !isLoading ? (
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <div className="text-gray-400 text-lg mb-2">该相册暂无照片</div>
                <button onClick={handleBackToAlbums} className="text-blue-400 hover:text-blue-300 transition-colors">
                  返回相册列表
                </button>
              </div>
            </div>
          ) : (
            <VirtualizedPhotoGrid photos={photos} onPhotoClick={handlePhotoClick} />
          )}
        </>
      )}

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
