import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import type { Photo } from '@/types/app/home';
import type { Album } from '@/types/app/album';
import { VirtualizedPhotoGrid } from '@/pages/album/components/VirtualizedPhotoGrid';
import { getAlbumListAPI, getAlbumPhotosAPI } from '@/api/album';
import { mapApiPhotosWithDimensions } from '@/utils/photoMapper';
import { getThumbnailUrl, getOptimizedImageUrl } from '@/utils/imageOptimizer';
import { motion } from 'framer-motion';
import { Button } from '@heroui/react';
import NullSvg from '@/assets/svg/null.svg';
import PhotoPreviewModal from './components/PhotoPreviewModal';

export default () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [album, setAlbum] = useState<Album | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const thumbnailRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbnailContainerRef = useRef<HTMLDivElement>(null);

  // 获取相册信息
  const getAlbumInfo = async (albumId: number) => {
    try {
      const { code, data } = await getAlbumListAPI({
        page: 1,
        limit: 100,
      });

      if (code === 200 && data) {
        const albumList = data.result || [];

        // 如果是全部相册（id为0），创建一个特殊的相册对象
        if (albumId === 0) {
          const allAlbum: Album = {
            id: 0,
            name: '全部',
            cover: albumList[0]?.cover || '',
            create_time: new Date().toISOString(),
            photos: [],
            photo_count: albumList.reduce((sum: number, album: Album) => sum + (album.photo_count || 0), 0),
          };
          setAlbum(allAlbum);
        } else {
          // 查找指定相册
          const foundAlbum = albumList.find((a: Album) => a.id === albumId);
          if (foundAlbum) {
            setAlbum(foundAlbum);
          }
        }
      }
    } catch (error) {
      console.error('获取相册信息失败:', error);
    }
  };

  // 获取指定相册的照片
  const getAlbumPhotoList = async (albumId: number) => {
    try {
      setIsLoading(true);

      const { code, data, message } = await getAlbumPhotosAPI(albumId, {
        page: 1,
        limit: 99999,
      });
      setThumbnails(data.result.map((item) => getThumbnailUrl(item.url, 244)));

      // request 拦截器已返回 res.data，所以这里直接是 Response<Paginate<Photo[]>>
      if (code === 200 && data) {
        // 将API返回的照片转换为展示格式，并加载真实尺寸
        const displayPhotos = await mapApiPhotosWithDimensions(data.result || []);
        setPhotos(displayPhotos);
      } else {
        console.error('获取相册照片失败:', message || '未知错误');
        setPhotos([]);
      }
    } catch (error) {
      console.error('获取相册照片失败:', error);
      setPhotos([]);
    } finally {
      setIsLoading(false);
    }
  };

  // 初始化数据
  useEffect(() => {
    if (id !== undefined) {
      const albumId = parseInt(id, 10);
      if (!isNaN(albumId)) {
        getAlbumInfo(albumId);
        getAlbumPhotoList(albumId);
      }
    }
  }, [id]);

  // 返回相册列表
  const handleBackToAlbums = useCallback(() => {
    navigate('/');
  }, [navigate]);

  // 处理图片点击
  const handlePhotoClick = useCallback(
    async (photo: Photo) => {
      const index = photos.findIndex((p) => p.id === photo.id);
      setCurrentPhotoIndex(index);
      setSelectedPhoto(photo);
      setIsImageLoading(true);

      // 预加载优化后的图片（使用预览尺寸：最大宽度1200px，高度根据宽高比计算）
      const maxDisplayWidth = 1200;
      const maxDisplayHeight = typeof window !== 'undefined' ? window.innerHeight * 0.72 : 800;
      const aspectRatio = photo.height / photo.width;
      let displayWidth = maxDisplayWidth;
      let displayHeight = displayWidth * aspectRatio;

      if (displayHeight > maxDisplayHeight) {
        displayHeight = maxDisplayHeight;
        displayWidth = displayHeight / aspectRatio;
      }

      const optimizedUrl = getOptimizedImageUrl(photo.url, Math.ceil(displayWidth), Math.ceil(displayHeight));
      const img = new Image();
      img.src = optimizedUrl;

      await new Promise((resolve) => {
        img.onload = () => {
          resolve(true);
        };
        img.onerror = () => {
          resolve(false);
        };
      });

      setIsImageLoading(false);
      setShowModal(true);
    },
    [photos]
  );

  // 切换到上一张图片
  const handlePrevious = useCallback(() => {
    if (currentPhotoIndex === null || currentPhotoIndex <= 0) return;
    const newIndex = currentPhotoIndex - 1;
    setCurrentPhotoIndex(newIndex);
    setSelectedPhoto(photos[newIndex]);
  }, [currentPhotoIndex, photos]);

  // 切换到下一张图片
  const handleNext = useCallback(() => {
    if (currentPhotoIndex === null || currentPhotoIndex >= photos.length - 1) return;
    const newIndex = currentPhotoIndex + 1;
    setCurrentPhotoIndex(newIndex);
    setSelectedPhoto(photos[newIndex]);
  }, [currentPhotoIndex, photos]);

  // 按索引跳转到指定图片（用于缩略图点击）
  const handleSelectByIndex = useCallback(
    (index: number) => {
      if (index < 0 || index >= photos.length) return;
      setCurrentPhotoIndex(index);
      setSelectedPhoto(photos[index]);
    },
    [photos]
  );

  // 关闭模态框
  const closeModal = useCallback(() => {
    setShowModal(false);
    setTimeout(() => {
      setSelectedPhoto(null);
      setCurrentPhotoIndex(null);
    }, 300);
  }, []);

  // 键盘快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showModal) return;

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
          closeModal();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showModal, handlePrevious, handleNext, closeModal]);

  // 自动滚动到当前选中的缩略图
  useEffect(() => {
    if (currentPhotoIndex !== null && thumbnailRefs.current[currentPhotoIndex] && thumbnailContainerRef.current) {
      const thumbnail = thumbnailRefs.current[currentPhotoIndex];
      const container = thumbnailContainerRef.current;

      if (thumbnail) {
        const thumbnailLeft = thumbnail.offsetLeft;
        const thumbnailWidth = thumbnail.offsetWidth;
        const containerScrollLeft = container.scrollLeft;
        const containerWidth = container.clientWidth;

        // 计算缩略图相对于容器的位置
        const isLeftOutOfView = thumbnailLeft < containerScrollLeft;
        const isRightOutOfView = thumbnailLeft + thumbnailWidth > containerScrollLeft + containerWidth;

        if (isLeftOutOfView || isRightOutOfView) {
          // 将缩略图滚动到容器中间位置
          const scrollPosition = thumbnailLeft - containerWidth / 2 + thumbnailWidth / 2;
          container.scrollTo({
            left: scrollPosition,
            behavior: 'smooth',
          });
        }
      }
    }
  }, [currentPhotoIndex]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {/* 加载状态 */}
      {isLoading && (
        <div className="fixed inset-0 bg-white/5 hover:bg-white/20 backdrop-blur-md flex items-center justify-center z-50">
          <div className="rounded-2xl p-8 flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="text-white text-lg">加载中...</div>
          </div>
        </div>
      )}

      {/* 返回按钮 */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        onClick={handleBackToAlbums}
        className="fixed top-8 left-8 z-40 flex items-center gap-2 hover:bg-white/20 backdrop-blur-md text-white px-6 py-3 rounded-full transition-all duration-300 border border-white/20 group cursor-pointer"
      >
        <svg
          className="w-5 h-5 transition-transform group-hover:-translate-x-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span className="hidden md:inline font-medium">返回相册列表</span>
      </motion.button>

      {/* 相册标题 */}
      {album && photos.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-7 left-1/2 -translate-x-1/2 z-40 bg-white/10 backdrop-blur-md px-8 py-3 rounded-full border border-white/20"
        >
          <div className="flex items-center gap-3">
            <h2 className="text-white text-xl font-bold">{album.name}</h2>
            <span className="text-gray-300 text-sm">{photos.length} 张照片</span>
          </div>
        </motion.div>
      )}

      {/* 照片墙或空状态 */}
      {photos.length === 0 && !isLoading ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <img loading="lazy" decoding="async" src={NullSvg} alt="空空如也" className="w-56 mb-10" />
            <Button color="primary" onPress={handleBackToAlbums}>
              空空如也
            </Button>
          </div>
        </div>
      ) : (
        <VirtualizedPhotoGrid photos={photos} onPhotoClick={handlePhotoClick} />
      )}

      <PhotoPreviewModal
        show={showModal}
        selectedPhoto={selectedPhoto}
        currentPhotoIndex={currentPhotoIndex}
        photos={photos}
        thumbnails={thumbnails}
        isImageLoading={isImageLoading}
        thumbnailRefs={thumbnailRefs}
        thumbnailContainerRef={thumbnailContainerRef}
        onClose={closeModal}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onSelectByIndex={handleSelectByIndex}
      />
    </div>
  );
};
