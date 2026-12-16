import { memo } from 'react';
import { motion } from 'framer-motion';
import type { Album } from '@/types/app/album';
import { AlbumCard } from '../AlbumCard';

interface AlbumGridProps {
  albums: Album[];
  onAlbumClick: (album: Album) => void;
}

// 相册网格组件
export const AlbumGrid = memo(({ albums, onAlbumClick }: AlbumGridProps) => {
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

      {/* 统一网格：从左到右排列，全部在前，其余相册依次排列，避免首行留白 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {albums.map((album, index) => (
          <div key={album.id ?? `album-${index}`}>
            <AlbumCard album={album} index={index} onClick={() => onAlbumClick(album)} />
          </div>
        ))}
      </div>
    </div>
  );
});

AlbumGrid.displayName = 'AlbumGrid';
