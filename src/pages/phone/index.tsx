import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import type { Photo } from '@/types/app/home';
import type { Album } from '@/types/app/album';
import { VirtualizedPhotoGrid } from '@/pages/album/components/VirtualizedPhotoGrid';
import { getAlbumListAPI, getAlbumPhotosAPI } from '@/api/album';
import { mapApiPhotosToDisplayPhotos } from '@/utils/photoMapper';
import { getPreviewImageUrl } from '@/utils/image';
import { motion, AnimatePresence } from 'framer-motion';
import { IoChevronBack, IoChevronForward } from 'react-icons/io5';
import { BsCalendar } from 'react-icons/bs';
import { Button } from '@heroui/react';
import NullSvg from '@/assets/svg/null.svg';

const PHOTOS_PAGE_SIZE = 40;

const getPreviewUrl = (photo: Photo) => getPreviewImageUrl(photo.url, photo.original_url);

export default () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [album, setAlbum] = useState<Album | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photosTotal, setPhotosTotal] = useState(0);
  const [photosPage, setPhotosPage] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const loadingMoreRef = useRef(false);

  const hasMore = photos.length < photosTotal;

  const getAlbumInfo = async (albumId: number) => {
    try {
      const response = await getAlbumListAPI({
        page: 1,
        limit: 100,
        scene: 'cover',
      });
      if (response.code === 200 && response.data) {
        const albumList = response.data.result || [];

        if (albumId === 0) {
          const allAlbum: Album = {
            id: 0,
            name: '全部',
            cover: albumList[0]?.cover || '',
            create_time: new Date().toISOString(),
            photos: [],
            photo_count: albumList.reduce((sum: number, item: Album) => sum + (item.photo_count || 0), 0),
          };
          setAlbum(allAlbum);
        } else {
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

  const loadPhotos = async (albumId: number, page: number, append = false) => {
    if (append) {
      if (loadingMoreRef.current) return;
      loadingMoreRef.current = true;
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await getAlbumPhotosAPI(albumId, {
        page,
        limit: PHOTOS_PAGE_SIZE,
        scene: 'grid',
      });

      if (response.code === 200 && response.data) {
        const displayPhotos = mapApiPhotosToDisplayPhotos(response.data.result || []);
        setPhotosTotal(response.data.total || 0);
        setPhotosPage(page);
        setPhotos((prev) => (append ? [...prev, ...displayPhotos] : displayPhotos));
      } else {
        if (!append) {
          setPhotos([]);
          setPhotosTotal(0);
        }
      }
    } catch (error) {
      console.error('获取相册照片失败:', error);
      if (!append) {
        setPhotos([]);
        setPhotosTotal(0);
      }
    } finally {
      if (append) {
        loadingMoreRef.current = false;
        setIsLoadingMore(false);
      } else {
        setIsLoading(false);
      }
    }
  };

  const handleLoadMore = useCallback(() => {
    if (!id || !hasMore || isLoading || isLoadingMore) return;
    const albumId = parseInt(id, 10);
    if (isNaN(albumId)) return;
    loadPhotos(albumId, photosPage + 1, true);
  }, [id, hasMore, isLoading, isLoadingMore, photosPage]);

  useEffect(() => {
    if (id !== undefined) {
      const albumId = parseInt(id, 10);
      if (!isNaN(albumId)) {
        setPhotos([]);
        setPhotosPage(1);
        setPhotosTotal(0);
        getAlbumInfo(albumId);
        loadPhotos(albumId, 1, false);
      }
    }
  }, [id]);

  const handleBackToAlbums = useCallback(() => {
    navigate('/');
  }, [navigate]);

  const openPreview = useCallback(async (photo: Photo, index: number) => {
    const url = getPreviewUrl(photo);
    setCurrentPhotoIndex(index);
    setSelectedPhoto(photo);
    setPreviewUrl(url);
    setIsImageLoading(true);

    const img = new Image();
    img.src = url;
    await new Promise((resolve) => {
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
    });

    setIsImageLoading(false);
    setShowModal(true);
  }, []);

  const handlePhotoClick = useCallback(
    (photo: Photo) => {
      const index = photos.findIndex((p) => p.id === photo.id);
      openPreview(photo, index);
    },
    [photos, openPreview],
  );

  const handlePrevious = useCallback(() => {
    if (currentPhotoIndex === null || currentPhotoIndex <= 0) return;
    const newIndex = currentPhotoIndex - 1;
    openPreview(photos[newIndex], newIndex);
  }, [currentPhotoIndex, photos, openPreview]);

  const handleNext = useCallback(() => {
    if (currentPhotoIndex === null || currentPhotoIndex >= photos.length - 1) return;
    const newIndex = currentPhotoIndex + 1;
    openPreview(photos[newIndex], newIndex);
  }, [currentPhotoIndex, photos, openPreview]);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setTimeout(() => {
      setSelectedPhoto(null);
      setPreviewUrl('');
      setCurrentPhotoIndex(null);
    }, 300);
  }, []);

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {isLoading && photos.length === 0 && (
        <div className="fixed inset-0 bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center z-50">
          <div className="rounded-2xl p-8 flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="text-white text-lg">加载中...</div>
          </div>
        </div>
      )}

      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        onClick={handleBackToAlbums}
        className="fixed top-8 left-8 z-40 flex items-center gap-2 hover:bg-white/20 backdrop-blur-md text-white px-6 py-3 rounded-full transition-all duration-300 border border-white/20 group cursor-pointer"
      >
        <svg className="w-5 h-5 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span className="hidden md:inline font-medium">返回相册列表</span>
      </motion.button>

      {album && photos.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-7 left-1/2 -translate-x-1/2 z-40 bg-white/10 backdrop-blur-md px-8 py-3 rounded-full border border-white/20"
        >
          <div className="flex items-center gap-3">
            <h2 className="text-white text-xl font-bold">{album.name}</h2>
            <span className="text-gray-300 text-sm">
              {photos.length}
              {photosTotal > photos.length ? ` / ${photosTotal}` : ''} 张照片
            </span>
          </div>
        </motion.div>
      )}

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
        <VirtualizedPhotoGrid photos={photos} onPhotoClick={handlePhotoClick} onReachEnd={handleLoadMore} hasMore={hasMore} isLoadingMore={isLoadingMore} />
      )}

      <AnimatePresence>
        {showModal && selectedPhoto && currentPhotoIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 backdrop-blur-md bg-black/60 flex items-center justify-center z-50"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="relative max-w-5xl w-full sm:mx-4 mx-2"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-center">
                <motion.div
                  key={currentPhotoIndex}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="relative inline-block max-w-full max-h-[95vh] rounded-2xl overflow-hidden bg-gray-900"
                >
                  {isImageLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-20">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                    </div>
                  )}

                  <img src={previewUrl} alt={selectedPhoto.title} className="max-w-full max-h-[95vh] w-auto h-auto block object-contain" />

                  {currentPhotoIndex > 0 && (
                    <button
                      className="flex justify-center items-center absolute left-4 top-1/2 z-10 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 border border-white/20 cursor-pointer"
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
                      className="flex justify-center items-center absolute right-4 top-1/2 z-10 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 border border-white/20 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNext();
                      }}
                    >
                      <IoChevronForward className="sm:w-8 sm:h-8 w-4 h-4 text-white" />
                    </button>
                  )}

                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent p-6 pt-20">
                    <motion.div key={currentPhotoIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }}>
                      <h3 className="text-white text-2xl font-medium mb-2 w-10/12 line-clamp-1 break-all">{selectedPhoto.title}</h3>

                      {selectedPhoto.description && <p className="text-white/70 leading-relaxed mb-3">{selectedPhoto.description}</p>}

                      <div className="flex items-center gap-4 text-gray-300">
                        <div className="flex items-center gap-2">
                          <BsCalendar className="w-4 h-4" />
                          <p className="text-sm">{selectedPhoto.create_time}</p>
                        </div>
                        <div className="text-sm text-gray-400">
                          {selectedPhoto.width} × {selectedPhoto.height}
                        </div>
                        <div className="text-sm text-gray-400">
                          {currentPhotoIndex + 1} / {photosTotal || photos.length}
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  <button
                    className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 border border-white/20 cursor-pointer"
                    onClick={closeModal}
                  >
                    <svg className="sm:w-6 sm:h-6 w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
