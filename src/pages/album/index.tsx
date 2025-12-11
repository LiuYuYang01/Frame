import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import Nav from '@/components/Nav';
import type { Album } from '@/types/app/album';
import { AlbumGrid } from './components/AlbumGrid';
import { getAlbumListAPI } from '@/api/album';

export default () => {
  const navigate = useNavigate();
  const [albums, setAlbums] = useState<Album[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 获取相册列表
  const getAlbumList = async () => {
    try {
      setIsLoading(true);
      // request 拦截器已返回 res.data，所以这里直接是 Response<Paginate<Album[]>>
      const { code, data, message } = await getAlbumListAPI({
        page: 1,
        limit: 100,
      });
      if (code === 200 && data) {
        const albumList = data.result || [];

        // 在列表开头添加一个"全部"相册
        const allAlbum: Album = {
          id: 0,
          name: '全部',
          cover: albumList[0]?.cover || '', // 使用第一个相册的封面，如果没有则为空
          create_time: new Date().toISOString(),
          photos: [],
          photo_count: albumList.reduce((sum: number, album: Album) => sum + (album.photo_count || 0), 0), // 计算所有照片总数
        };

        setAlbums([allAlbum, ...albumList]);
      } else {
        console.error('获取相册列表失败:', message || '未知错误');
        setAlbums([]);
      }
    } catch (error) {
      console.error('获取相册列表失败:', error);
      setAlbums([]);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理相册点击，跳转到照片页面
  const handleAlbumClick = (album: Album) => {
    if (album.id !== undefined && album.id !== null) {
      navigate(`/photo/${album.id}`);
    }
  };

  useEffect(() => {
    getAlbumList();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 relative">
      <Nav />

      {/* 加载状态 */}
      {isLoading && (
        <div className="fixed inset-0 bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center z-50">
          <div className="rounded-2xl p-8 flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="text-white text-lg">加载中...</div>
          </div>
        </div>
      )}

      {/* 相册列表 */}
      <AlbumGrid albums={albums} onAlbumClick={handleAlbumClick} />
    </div>
  );
};
