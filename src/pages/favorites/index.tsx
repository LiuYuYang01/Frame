import { useEffect, useState } from 'react';
import { getAlbumListAPI } from '@/api/album';
import { FEATURED_ALBUM_NAME } from '@/utils/albumList';
import type { Album } from '@/types/app/album';
import Nav from '@/components/Nav';
import Phone from '@/pages/phone';
import NullSvg from '@/assets/svg/null.svg';

/** 收藏 tab：展示所有标记为收藏的照片 */
export default function Favorites() {
  const [album, setAlbum] = useState<Album | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        // 收藏相册由后端固定返回在第一页列表中，这里直接取原始列表（前端展示相册列表时才会过滤掉它）
        const response = await getAlbumListAPI({ page: 1, limit: 100 });
        const list: Album[] = response.data?.result || [];
        const featured = list.find((item) => item.name === FEATURED_ALBUM_NAME);
        if (!cancelled) {
          setAlbum(featured ?? null);
        }
      } catch (error) {
        console.error('获取收藏相册失败:', error);
        if (!cancelled) setAlbum(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!isLoading && album && (album.photo_count ?? 0) > 0) {
    return <Phone albumId={album.id} variant="favorites" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      <Nav />
      <div className="min-h-screen flex items-center justify-center">
        {isLoading ? (
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        ) : (
          <div className="text-center">
            <img src={NullSvg} alt="暂无收藏" className="w-56 mb-10 mx-auto" />
            <div className="text-gray-400 text-lg">还没有收藏的照片</div>
          </div>
        )}
      </div>
    </div>
  );
}
