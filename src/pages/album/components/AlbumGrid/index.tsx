import { memo } from 'react';
import { motion } from 'framer-motion';
import type { Album } from '@/types/app/album';
import { FEATURED_ALBUM_NAME } from '@/utils/albumList';
import { AlbumCard } from '../AlbumCard';

interface AlbumGridProps {
  albums: Album[];
  onAlbumClick: (album: Album) => void;
}

// 相册网格组件
export const AlbumGrid = memo(({ albums, onAlbumClick }: AlbumGridProps) => {
  const pinnedAlbums = albums.filter((album) => album.id === 0 || album.name === FEATURED_ALBUM_NAME);
  const regularAlbums = albums.filter((album) => album.id !== 0 && album.name !== FEATURED_ALBUM_NAME);

  if (albums.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-lg mb-2">暂无相册</div>
          <div className="text-gray-500 text-sm">请先创建相册</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen p-8 pt-[100px] sm:pt-8">
      {/* 标题区域 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">回忆录</h1>
        <p className="text-gray-400 text-lg">共 {albums.length} 个相册</p>
      </motion.div>

      {/* 固定相册：全部、收藏 */}
      {pinnedAlbums.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-6">
          {pinnedAlbums.map((album, index) => (
            <div key={album.id ?? `pinned-${index}`}>
              <AlbumCard album={album} index={index} onClick={() => onAlbumClick(album)} />
            </div>
          ))}
        </div>
      )}

      {/* 其他相册瀑布流 */}
      {regularAlbums.length > 0 && (
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6">
          {regularAlbums.map((album, index) => (
            <div key={album.id || index} className="break-inside-avoid mb-6">
              <AlbumCard album={album} index={index + pinnedAlbums.length} onClick={() => onAlbumClick(album)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

AlbumGrid.displayName = 'AlbumGrid';
