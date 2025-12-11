import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import type { Photo } from '@/types/app/home';
import type { Album } from '@/types/app/album';
import { VirtualizedPhotoGrid } from '@/pages/album/components/VirtualizedPhotoGrid';
import { getAlbumListAPI, getAlbumPhotosAPI } from '@/api/album';
import { mapApiPhotosWithDimensions } from '@/utils/photoMapper';
import { motion, AnimatePresence } from 'framer-motion';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';
import { BsCalendar } from 'react-icons/bs';
import { Button } from '@heroui/react';
import NullSvg from '@/assets/svg/null.svg';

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
      setThumbnails(data.result.map((item) => item.url + '?imageView2/1/w/244/h/244'));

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

      // 预加载图片
      const img = new Image();
      img.src = photo.url;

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
            <img src={NullSvg} alt="空空如也" className="w-56 mb-10" />
            <Button color="primary" onPress={handleBackToAlbums}>
              空空如也
            </Button>
          </div>
        </div>
      ) : (
        <VirtualizedPhotoGrid photos={photos} onPhotoClick={handlePhotoClick} />
      )}

      {/* 照片预览模态框 */}
      <AnimatePresence>
        {showModal && selectedPhoto && currentPhotoIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 backdrop-blur-2xl bg-black/70 flex items-start justify-center z-50 p-3 sm:p-4 md:p-6 lg:p-8 overflow-y-auto"
            onClick={closeModal}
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
                  {/* 图片信息 */}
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
                          onClick={closeModal}
                        >
                          <svg
                            className="sm:w-6 sm:h-6 w-4 h-4 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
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
                              handlePrevious();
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
                              handleNext();
                            }}
                          >
                            <IoChevronForward className="sm:w-8 sm:h-8 w-4 h-4 text-white" />
                          </button>
                        )}

                        {/* 底部信息栏 */}
                        {/* <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-6 pt-24 rounded-b-md">
                          <motion.div
                            key={currentPhotoIndex}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.15 }}
                          >
                            <h3 className="text-white text-2xl font-semibold mb-2 w-11/12 line-clamp-1 break-all drop-shadow-sm">
                              {selectedPhoto.title}
                            </h3>

                            {selectedPhoto.description && (
                              <p className="text-white/70 leading-relaxed mb-3">{selectedPhoto.description}</p>
                            )}

                            <div className="flex flex-wrap items-center gap-4 text-gray-200">
                              <div className="flex items-center gap-2">
                                <BsCalendar className="w-4 h-4" />
                                <p className="text-sm">{selectedPhoto.create_time || '未知时间'}</p>
                              </div>
                              <div className="text-sm text-gray-300">
                                {selectedPhoto.width} × {selectedPhoto.height}
                              </div>
                              <div className="text-sm text-gray-300">
                                {currentPhotoIndex + 1} / {photos.length}
                              </div>
                            </div>
                          </motion.div>
                        </div> */}
                      </div>
                    </div>
                  </motion.div>

                  {/* 图片信息 */}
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
                          onClick={() => handleSelectByIndex(index)}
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
    </div>
  );
};
