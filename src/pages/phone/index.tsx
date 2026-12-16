import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import type { Photo } from '@/types/app/home';
import type { Album } from '@/types/app/album';
import { VirtualizedPhotoGrid } from '@/pages/album/components/VirtualizedPhotoGrid';
import { getAlbumListAPI, getAlbumPhotosAPI } from '@/api/album';
import { mapApiPhotosToDisplayPhotos } from '@/utils/photoMapper';
import { buildPublicAlbumList } from '@/utils/albumList';
import { getOriginalImageUrl } from '@/utils/image';
import { motion, AnimatePresence } from 'framer-motion';
import { IoChevronBack, IoChevronForward, IoInformationCircleOutline } from 'react-icons/io5';
import { Button } from '@heroui/react';
import NullSvg from '@/assets/svg/null.svg';
import { formatFileSize } from '@/utils/formatSize';
import Nav from '@/components/Nav';

interface PhonePageProps {
  /** 直接指定相册 ID（收藏 tab 复用本页） */
  albumId?: number;
  /** album：相册照片页；favorites：收藏 tab 页 */
  variant?: 'album' | 'favorites';
}

const THUMBNAIL_HEIGHT = 72;
const THUMBNAIL_BAR_HEIGHT = 80;

const PHOTOS_PAGE_SIZE = 40;
const SWIPE_THRESHOLD = 64;

// 会话内记忆信息面板开关状态，避免每次打开预览都重置
let rememberShowInfo = false;

const getPhotoUrl = (photo: Photo) => getOriginalImageUrl(photo.url, photo.original_url);

/** 纯水平滑动，不改透明度，避免和图片加载动画打架 */
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? '100%' : '-100%',
  }),
  center: {
    x: 0,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? '-100%' : '100%',
  }),
};

const slideTransition = {
  x: { type: 'tween' as const, duration: 0.32, ease: [0.32, 0.72, 0, 1] as const },
};

/** 单张预览：缩略图立刻显示，高清加载完再叠上；状态自包含，避免进出场串图 */
const PreviewSlide = ({ photo }: { photo: Photo }) => {
  const thumbUrl = photo.url;
  const hdUrl = getPhotoUrl(photo);
  const [hdLoaded, setHdLoaded] = useState(false);

  useEffect(() => {
    setHdLoaded(false);
    const img = new Image();
    img.src = hdUrl;

    if (img.complete) {
      setHdLoaded(true);
      return;
    }

    const handleDone = () => setHdLoaded(true);
    img.addEventListener('load', handleDone);
    img.addEventListener('error', handleDone);
    return () => {
      img.removeEventListener('load', handleDone);
      img.removeEventListener('error', handleDone);
    };
  }, [hdUrl]);

  return (
    <div className="relative h-full w-full">
      {/* object-contain 在整个预览区内自适应缩放并恒定居中，不依赖视口单位计算 */}
      <img
        src={thumbUrl}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />
      <img
        src={hdUrl}
        alt={photo.title}
        draggable={false}
        className="absolute inset-0 h-full w-full object-contain transition-opacity duration-300"
        style={{ opacity: hdLoaded ? 1 : 0 }}
      />
    </div>
  );
};

export default ({ albumId: propAlbumId, variant = 'album' }: PhonePageProps = {}) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isFavorites = variant === 'favorites';
  const resolvedAlbumId = propAlbumId ?? (id !== undefined ? parseInt(id, 10) : Number.NaN);
  const [album, setAlbum] = useState<Album | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photosTotal, setPhotosTotal] = useState(0);
  const [photosPage, setPhotosPage] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showInfo, setShowInfo] = useState(() => rememberShowInfo);
  const [isLoading, setIsLoading] = useState(!Number.isNaN(resolvedAlbumId));
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [slideDirection, setSlideDirection] = useState(0);
  const loadingMoreRef = useRef(false);
  const thumbnailContainerRef = useRef<HTMLDivElement>(null);
  const activeThumbnailRef = useRef<HTMLButtonElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });

  const hasMore = photos.length < photosTotal;

  const getAlbumInfo = async (albumId: number) => {
    try {
      const response = await getAlbumListAPI({
        page: 1,
        limit: 100,
      });
      if (response.code === 200 && response.data) {
        const rawList = response.data.result || [];
        const foundAlbum = buildPublicAlbumList(rawList).find((a) => a.id === albumId) ?? rawList.find((a) => a.id === albumId);
        if (foundAlbum) {
          setAlbum(foundAlbum);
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
    if (Number.isNaN(resolvedAlbumId) || !hasMore || isLoading || isLoadingMore) return;
    loadPhotos(resolvedAlbumId, photosPage + 1, true);
  }, [resolvedAlbumId, hasMore, isLoading, isLoadingMore, photosPage]);

  useEffect(() => {
    if (!Number.isNaN(resolvedAlbumId)) {
      setPhotos([]);
      setPhotosPage(1);
      setPhotosTotal(0);
      getAlbumInfo(resolvedAlbumId);
      loadPhotos(resolvedAlbumId, 1, false);
    }
  }, [resolvedAlbumId]);

  const handleBackToAlbums = useCallback(() => {
    navigate('/album');
  }, [navigate]);

  const openPreview = useCallback((photo: Photo, index: number, direction = 0) => {
    setSlideDirection(direction);
    setCurrentPhotoIndex(index);
    setSelectedPhoto(photo);
    setShowModal(true);
  }, []);

  const handlePhotoClick = useCallback(
    (photo: Photo) => {
      const index = photos.findIndex((p) => p.id === photo.id);
      openPreview(photo, index, 0);
    },
    [photos, openPreview],
  );

  const handlePrevious = useCallback(() => {
    if (currentPhotoIndex === null || currentPhotoIndex <= 0) return;
    const newIndex = currentPhotoIndex - 1;
    openPreview(photos[newIndex], newIndex, -1);
  }, [currentPhotoIndex, photos, openPreview]);

  const handleNext = useCallback(() => {
    if (currentPhotoIndex === null || currentPhotoIndex >= photos.length - 1) return;
    const newIndex = currentPhotoIndex + 1;
    openPreview(photos[newIndex], newIndex, 1);
  }, [currentPhotoIndex, photos, openPreview]);

  const closeModal = useCallback(() => {
    setShowModal(false);
    setTimeout(() => {
      setSelectedPhoto(null);
      setCurrentPhotoIndex(null);
      setSlideDirection(0);
    }, 200);
  }, []);

  const toggleInfoPanel = useCallback(() => {
    setShowInfo((prev) => {
      rememberShowInfo = !prev;
      return !prev;
    });
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;

    const deltaX = Math.abs(e.touches[0].clientX - touchStartXRef.current);
    const deltaY = Math.abs(e.touches[0].clientY - touchStartYRef.current);

    // 水平滑动占优势时阻止默认滚动，避免切换图片时页面上下抖动
    if (deltaX > deltaY && deltaX > 10) {
      e.preventDefault();
    }
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartXRef.current === null) return;

      const endX = e.changedTouches[0].clientX;
      const diff = touchStartXRef.current - endX;

      if (Math.abs(diff) > SWIPE_THRESHOLD) {
        if (diff > 0) {
          handleNext();
        } else {
          handlePrevious();
        }
      }

      touchStartXRef.current = null;
      touchStartYRef.current = null;
    },
    [handleNext, handlePrevious],
  );

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    dragStartXRef.current = e.clientX;
  }, []);

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (dragStartXRef.current === null) return;

      const diff = dragStartXRef.current - e.clientX;

      if (Math.abs(diff) > SWIPE_THRESHOLD) {
        if (diff > 0) {
          handleNext();
        } else {
          handlePrevious();
        }
      }

      dragStartXRef.current = null;
    },
    [handleNext, handlePrevious],
  );

  const handleMouseLeave = useCallback(() => {
    dragStartXRef.current = null;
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

  // 当前缩略图滚动到可视区域
  useEffect(() => {
    if (!showModal || !activeThumbnailRef.current || !thumbnailContainerRef.current) return;

    const container = thumbnailContainerRef.current;
    const active = activeThumbnailRef.current;
    const containerRect = container.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();

    const isOverflowing = container.scrollWidth > container.clientWidth;
    if (!isOverflowing) return;

    const targetScrollLeft =
      activeRect.left -
      containerRect.left +
      container.scrollLeft -
      containerRect.width / 2 +
      activeRect.width / 2;

    container.scrollTo({
      left: targetScrollLeft,
      behavior: 'smooth',
    });
  }, [currentPhotoIndex, showModal]);

  // 监听预览区尺寸变化（含信息面板开合时的宽度过渡），用于计算照片实际显示区域
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => setStageSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [showModal]);

  // 从标题后缀提取格式徽章文案（mapper 已保证标题带真实后缀）
  const selectedFileFormat = selectedPhoto?.title.match(/\.([a-zA-Z0-9]+)$/)?.[1]?.toUpperCase();

  // object-contain 居中后照片的实际渲染矩形，图注渐变需贴合它而不是整个预览区
  const captionRect = (() => {
    if (!stageSize.w || !selectedPhoto?.width || !selectedPhoto?.height) return null;
    const scale = Math.min(stageSize.w / selectedPhoto.width, stageSize.h / selectedPhoto.height);
    const dispW = selectedPhoto.width * scale;
    const dispH = selectedPhoto.height * scale;
    return {
      left: (stageSize.w - dispW) / 2,
      width: dispW,
      bottom: (stageSize.h - dispH) / 2,
    };
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {isFavorites && <Nav />}

      {isLoading && photos.length === 0 && (
        <div className="fixed inset-0 bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center z-50">
          <div className="rounded-2xl p-8 flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="text-white text-lg">加载中...</div>
          </div>
        </div>
      )}

      {!isFavorites && (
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
      )}

      {!isFavorites && album && photos.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-7 left-1/2 -translate-x-1/2 z-40 bg-white/10 backdrop-blur-md px-8 py-2 rounded-full border border-white/20"
        >
          <div className="flex items-center gap-3">
            <h2 className="text-white text-xl font-bold">{album.name}</h2>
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
        <VirtualizedPhotoGrid
          photos={photos}
          onPhotoClick={handlePhotoClick}
          onReachEnd={handleLoadMore}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
        />
      )}

      <AnimatePresence>
        {showModal && selectedPhoto && currentPhotoIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex flex-col bg-black"
            onClick={closeModal}
          >
            {/* 全屏模糊背景：弱遮罩 + 强模糊，左右更接近参考图效果 */}
            <div className="absolute inset-0 overflow-hidden">
              <img
                src={selectedPhoto.url}
                alt=""
                aria-hidden
                className="absolute inset-0 h-full w-full scale-125 object-cover opacity-100 blur-2xl brightness-110 saturate-125"
              />
              <div className="absolute inset-0 bg-black/25" />
            </div>

            {/* 顶部操作组：位置固定不动，面板展开时正好嵌入面板头部右上角，避免按钮漂移的怪异感 */}
            <div className="absolute top-3 right-3 z-30 flex items-center gap-1 rounded-full border border-white/15 bg-black/30 p-1.5 backdrop-blur-md">
              <button
                type="button"
                aria-label={showInfo ? '隐藏文件信息' : '显示文件信息'}
                className={`rounded-full p-1.5 cursor-pointer ${showInfo ? 'bg-white text-gray-900' : 'text-white hover:bg-white/15'}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleInfoPanel();
                }}
              >
                <IoInformationCircleOutline className="h-4 w-4" />
              </button>
              <button
                aria-label="关闭预览"
                className="rounded-full p-1.5 text-white hover:bg-white/15 cursor-pointer"
                onClick={closeModal}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 顶部信息：切换时不重播入场动画，避免和滑动抢戏 */}
            {/* <div className="absolute top-4 left-4 z-30 flex flex-col gap-1 pointer-events-none">
              <h3 className="text-white text-base font-medium line-clamp-1 max-w-[70vw] drop-shadow-md">
                {selectedPhoto.title}
              </h3>
              <div className="flex items-center gap-3 text-gray-300 text-xs">
                <span>
                  {currentPhotoIndex + 1} / {photosTotal || photos.length}
                </span>
                <span>
                  {selectedPhoto.width} × {selectedPhoto.height}
                </span>
              </div>
            </div> */}

            {/* 主图区域：占满顶部到缩略图条之间的空间；桌面端面板打开时右侧让位，让图片在可见区域内居中 */}
            <div
              ref={stageRef}
              className={`absolute inset-x-0 top-0 z-10 overflow-hidden select-none transition-[right] duration-200 ${showInfo ? 'sm:right-80' : ''}`}
              style={{ bottom: THUMBNAIL_BAR_HEIGHT }}
              onClick={(e) => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onMouseDown={handleMouseDown}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
            >
              <AnimatePresence initial={false} custom={slideDirection}>
                <motion.div
                  key={selectedPhoto.id}
                  custom={slideDirection}
                  variants={slideVariants}
                  initial={slideDirection === 0 ? false : 'enter'}
                  animate="center"
                  exit="exit"
                  transition={slideTransition}
                  className="absolute inset-0"
                >
                  <PreviewSlide photo={selectedPhoto} />
                </motion.div>
              </AnimatePresence>

              {/* PC：左右切换按钮固定在视口左右两侧、垂直居中；移动端隐藏（用滑动切换） */}
              {currentPhotoIndex > 0 && (
                <button
                  type="button"
                  aria-label="上一张"
                  className="absolute left-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/30 text-white backdrop-blur-md transition-all duration-200 hover:bg-black/50 sm:flex cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevious();
                  }}
                >
                  <IoChevronBack className="h-6 w-6" />
                </button>
              )}

              {currentPhotoIndex < photos.length - 1 && (
                <button
                  type="button"
                  aria-label="下一张"
                  className="absolute right-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/10 bg-black/30 text-white backdrop-blur-md transition-all duration-200 hover:bg-black/50 sm:flex cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                >
                  <IoChevronForward className="h-6 w-6" />
                </button>
              )}

              {/* 图注：拍摄时的感受/记录，贴合照片实际显示区域，有文案才显示 */}
              {selectedPhoto.description && (
                <div
                  className="pointer-events-none absolute z-20 bg-linear-to-t from-black/60 via-black/30 to-transparent px-5 pt-16 pb-5"
                  style={captionRect ?? { left: 0, right: 0, bottom: 0 }}
                >
                  <motion.p
                    key={selectedPhoto.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1, ease: 'easeOut' }}
                    className="mx-auto max-w-2xl text-center text-sm leading-relaxed text-white/90 line-clamp-3"
                  >
                    {selectedPhoto.description}
                  </motion.p>
                </div>
              )}
            </div>

            {/* 文件信息面板：悬浮覆盖式，不改变主图居中与缩略图布局；桌面靠右，移动端为底部抽屉（收起时多位移一个缩略图条高度，避免在条的透明背景后透出） */}
            <aside
              className={`absolute left-0 right-0 z-20 flex flex-col gap-4 rounded-t-2xl border-t border-white/10 bg-black/45 p-6 pb-28 backdrop-blur-xl transition-transform duration-200 sm:left-auto sm:top-0 sm:w-80 sm:rounded-none sm:border-t-0 sm:border-l sm:pb-6 ${showInfo ? 'translate-y-0 sm:translate-x-0' : 'translate-y-[calc(100%_+_5rem)] sm:translate-y-0 sm:translate-x-full'}`}
              style={{ bottom: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 标签和序号靠左成组，右上角留给操作按钮，避免序号顶到按钮上 */}
              <div className="flex items-baseline gap-3">
                <span className="text-xs tracking-[0.2em] text-white/50">文件信息</span>
                <span className="text-xs tabular-nums text-white/50">
                  {currentPhotoIndex + 1} / {photosTotal || photos.length}
                </span>
              </div>

              <h3 className="truncate text-base font-medium text-white" title={selectedPhoto.title}>
                {selectedPhoto.title}
              </h3>

              {/* 文件信息：有值才展示 */}
              <div className="space-y-1.5 text-xs">
                {selectedFileFormat && (
                  <div className="flex gap-3">
                    <span className="w-14 shrink-0 text-white/40">图片格式</span>
                    <span className="text-white/75">{selectedFileFormat}</span>
                  </div>
                )}
                {selectedPhoto.width > 0 && selectedPhoto.height > 0 && (
                  <div className="flex gap-3">
                    <span className="w-14 shrink-0 text-white/40">图片尺寸</span>
                    <span className="tabular-nums text-white/75">
                      {selectedPhoto.width} × {selectedPhoto.height}
                    </span>
                  </div>
                )}
                {selectedPhoto.size > 0 && (
                  <div className="flex gap-3">
                    <span className="w-14 shrink-0 text-white/40">图片大小</span>
                    <span className="tabular-nums text-white/75">{formatFileSize(selectedPhoto.size)}</span>
                  </div>
                )}
                {album?.name && (
                  <div className="flex gap-3">
                    <span className="w-14 shrink-0 text-white/40">所属相册</span>
                    <span className="truncate text-white/75" title={album.name}>
                      {album.name}
                    </span>
                  </div>
                )}
                {selectedPhoto.location && (
                  <div className="flex gap-3">
                    <span className="w-14 shrink-0 text-white/40">拍摄地点</span>
                    <span className="truncate text-white/75" title={selectedPhoto.location}>
                      {selectedPhoto.location}
                    </span>
                  </div>
                )}
                {selectedPhoto.camera && (
                  <div className="flex gap-3">
                    <span className="w-14 shrink-0 text-white/40">拍摄设备</span>
                    <span className="truncate text-white/75" title={selectedPhoto.camera}>
                      {selectedPhoto.camera}
                    </span>
                  </div>
                )}
              </div>

              {/* 标签徽章 */}
              {selectedPhoto.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedPhoto.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/70">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </aside>

            {/* 底部缩略图条：与主图区域同宽，保证居中基准一致 */}
            <div
              ref={thumbnailContainerRef}
              className={`absolute inset-x-0 bottom-0 z-20 flex items-center gap-1 px-2 py-0 overflow-x-auto transition-[right] duration-200 ${showInfo ? 'sm:right-80' : ''}`}
              style={{ height: THUMBNAIL_BAR_HEIGHT }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* 照片少时整体居中，放不下时自动回退为左对齐滚动 */}
              <div className="mx-auto flex w-max items-center gap-1">
                {photos.map((photo, index) => {
                  const isActive = index === currentPhotoIndex;
                  return (
                    <button
                      key={photo.id}
                      ref={isActive ? activeThumbnailRef : undefined}
                      onClick={() => {
                        const direction =
                          currentPhotoIndex === null || index === currentPhotoIndex
                            ? 0
                            : index > currentPhotoIndex
                              ? 1
                              : -1;
                        openPreview(photo, index, direction);
                      }}
                      className={`relative shrink-0 overflow-hidden transition-all duration-200 cursor-pointer ${isActive
                          ? 'opacity-100'
                          : 'opacity-60 hover:opacity-90'
                        }`}
                      style={{
                        height: THUMBNAIL_HEIGHT,
                        aspectRatio: `${photo.width || 1} / ${photo.height || 1}`,
                      }}
                    >
                      <img
                        src={photo.url}
                        alt={photo.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      {isActive && (
                        <div className="absolute inset-0 bg-white/10" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
