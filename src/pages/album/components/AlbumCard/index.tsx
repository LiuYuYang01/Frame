import { memo, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import type { Album } from '@/types/app/album';
import { getOriginalImageUrl } from '@/utils/image';

interface AlbumCardProps {
  album: Album;
  index: number;
  onClick: () => void;
}

// 相册卡片组件
export const AlbumCard = memo(({ album, index, onClick }: AlbumCardProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
  }, []);

  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.05, 0.3),
        ease: [0.25, 0.1, 0.25, 1],
      }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      onClick={onClick}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="relative overflow-hidden rounded-2xl cursor-pointer group"
      style={{
        boxShadow: isHovered
          ? '0 20px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)'
          : '0 8px 16px rgba(0, 0, 0, 0.2)',
      }}
    >
      {/* 封面图片 - 4:3 比例完整显示 */}
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-800">
        {!album.cover && (
          <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
            <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}

        {!imageLoaded && !imageError && album.cover && (
          <div className="w-full h-full bg-gray-800 animate-pulse flex items-center justify-center">
            <div className="w-10 h-10 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {imageError && (
          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
            <div className="text-gray-400">加载失败</div>
          </div>
        )}

        {!imageError && album.cover && (
          <img
            src={getOriginalImageUrl(album.cover, album.original_cover)}
            alt={album.name}
            loading="lazy"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`w-full h-full object-cover transition-all duration-500 ${
              imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
            } ${isHovered ? 'scale-110' : 'scale-100'}`}
          />
        )}

        {/* 渐变遮罩 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* 悬停时显示的照片预览网格 */}
        {imageLoaded && album.photos && album.photos.length > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 grid grid-cols-2 gap-1 p-1"
          >
            {album.photos.slice(0, 4).map((photo, idx) => (
              <div key={photo.id || idx} className="relative overflow-hidden rounded-lg bg-gray-900">
                <img src={photo.url} alt={`${album.name} preview ${idx + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </motion.div>
        )}
      </div>

      {/* 相册信息 */}
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <motion.div animate={{ y: isHovered ? -5 : 0 }} transition={{ duration: 0.3 }}>
          <h3 className="text-white font-bold text-xl mb-2 drop-shadow-lg">{album.name}</h3>

          <div className="flex items-center gap-2">
            <motion.div
              animate={{ scale: isHovered ? 1.05 : 1 }}
              transition={{ duration: 0.3 }}
              className="inline-flex items-center gap-1.5 text-white/90 text-sm bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className="font-medium">{album.photo_count || 0} 张照片</span>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* 点击提示 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
        transition={{ duration: 0.3 }}
        className="absolute top-4 right-4"
      >
        <div className="bg-white/20 backdrop-blur-md px-3 py-2 rounded-lg border border-white/30">
          <span className="text-white text-xs font-medium">点击查看</span>
        </div>
      </motion.div>
    </motion.div>
  );
});

AlbumCard.displayName = 'AlbumCard';
