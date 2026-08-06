import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import Nav from '@/components/Nav';
import { getAlbumPhotosAPI } from '@/api/album';
import { getOriginalImageUrl } from '@/utils/image';
import type { Photo } from '@/types/app/photo';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';
import Masonry from 'react-masonry-css';

/** 每页加载的照片数量 */
const PAGE_SIZE = 50;

/** 按年月分组的照片 */
interface PhotoGroup {
  key: string; // 形如 "2026-07"
  year: number;
  month: number;
  label: string; // 形如 "2026年7月"
  photos: Photo[];
}

/** 瀑布流列数：照片少时单列，多时多列 */
const getMasonryBreakpoints = (imageCount: number): { default: number; 1100: number; 700: number; 480: number } => {
  if (imageCount <= 1) {
    return { default: 1, 1100: 1, 700: 1, 480: 1 };
  }
  return { default: 4, 1100: 3, 700: 2, 480: 1 };
};

/** 把照片按年月分组，并按时间倒序排列 */
const groupPhotosByMonth = (photos: Photo[]): PhotoGroup[] => {
  const map = new Map<string, Photo[]>();

  for (const photo of photos) {
    const date = new Date(photo.create_time);
    if (Number.isNaN(date.getTime())) continue;

    const year = date.getFullYear();
    const month = date.getMonth() + 1; // 1-12
    const key = `${year}-${String(month).padStart(2, '0')}`;

    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(photo);
  }

  // 后端已按 create_time DESC 返回，分页数据追加后整体重排一次保证顺序
  return Array.from(map.entries())
    .map(([key, list]) => {
      const [yearStr, monthStr] = key.split('-');
      const year = Number(yearStr);
      const month = Number(monthStr);
      list.sort((a, b) => new Date(b.create_time).getTime() - new Date(a.create_time).getTime());
      return { key, year, month, label: `${year}年${month}月`, photos: list };
    })
    .sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.month - a.month;
    });
};

export default () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false); // 首屏加载
  const [isLoadingMore, setIsLoadingMore] = useState(false); // 加载更多
  const [loaded, setLoaded] = useState(false);
  const loadingMoreRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const hasMore = photos.length < total;

  /** 加载一页照片，append=true 时追加到已有列表 */
  const loadPhotos = useCallback(async (pageNum: number, append: boolean) => {
    if (append) {
      if (loadingMoreRef.current) return;
      loadingMoreRef.current = true;
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    try {
      const { data } = await getAlbumPhotosAPI(0, { page: pageNum, limit: PAGE_SIZE });
      const list = data?.result || [];
      setTotal(data?.total || 0);
      setPage(pageNum);
      setPhotos((prev) => {
        if (!append) return list;
        // 按 id 去重，防止后端分页重复导致同一张照片出现多次
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...list.filter((p) => !seen.has(p.id))];
      });
    } catch (error) {
      console.error('加载照片失败:', error);
      if (!append) setPhotos([]);
    } finally {
      if (append) {
        loadingMoreRef.current = false;
        setIsLoadingMore(false);
      } else {
        setIsLoading(false);
        setLoaded(true);
      }
    }
  }, []);

  // 首次加载第一页
  useEffect(() => {
    loadPhotos(1, false);
  }, [loadPhotos]);

  // 滚动到底部自动加载下一页
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && hasMore && !isLoadingMore && !isLoading) {
          loadPhotos(page + 1, true);
        }
      },
      { rootMargin: '600px 0px' } // 提前 600px 触发，体验更流畅
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, isLoading, page, loadPhotos]);

  const groups = useMemo(() => groupPhotosByMonth(photos), [photos]);
  const totalCount = total;

  // 年份侧边导航（快速跳转）
  const yearList = useMemo(() => {
    const seen = new Set<number>();
    const years: { year: number; count: number }[] = [];
    for (const g of groups) {
      if (!seen.has(g.year)) {
        seen.add(g.year);
        years.push({ year: g.year, count: 0 });
      }
      years[years.length - 1].count += g.photos.length;
    }
    return years;
  }, [groups]);

  const scrollToYear = (year: number) => {
    const el = document.getElementById(`timeline-year-${year}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      <Nav />

      {/* 首屏加载状态 */}
      {isLoading && (
        <div className="fixed inset-0 bg-white/5 backdrop-blur-md flex items-center justify-center z-50">
          <div className="rounded-2xl p-8 flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="text-white text-lg">加载回忆中...</div>
          </div>
        </div>
      )}

      {/* 主体 */}
      <div className="pt-28 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* 头部 */}
          <div className="mb-10 text-center">
            <h1 className="text-4xl font-bold text-white mb-2">时间线</h1>
            <p className="text-white/50 text-sm">
              {loaded ? `共 ${totalCount} 张照片，跨越 ${yearList.length} 个年头` : '正在加载...'}
            </p>
          </div>

          {/* 空状态 */}
          {loaded && groups.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-white/40">
              <div className="text-6xl mb-4">📷</div>
              <div className="text-lg">还没有照片，去上传第一张吧</div>
            </div>
          )}

          <PhotoProvider
            speed={() => 800}
            easing={(type) =>
              type === 2 ? 'cubic-bezier(0.36, 0, 0.66, -0.56)' : 'cubic-bezier(0.34, 1.56, 0.64, 1)'
            }
          >
            <div className="flex gap-8">
              {/* 左侧年份导航（粘性） */}
              {yearList.length > 0 && (
                <aside className="hidden lg:block w-32 flex-shrink-0">
                  <div className="sticky top-32">
                    <div className="text-white/40 text-xs mb-3 px-2">快速跳转</div>
                    <div className="flex flex-col gap-1 border-l border-white/10">
                      {yearList.map((y) => (
                        <button
                          key={y.year}
                          onClick={() => scrollToYear(y.year)}
                          className="text-left px-3 py-1.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors cursor-pointer -ml-px border-l-2 border-transparent hover:border-white/40"
                        >
                          <span className="font-semibold">{y.year}</span>
                          <span className="text-white/30 text-xs ml-1.5">{y.count}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </aside>
              )}

              {/* 右侧时间线内容 */}
              <div className="flex-1 min-w-0">
                {groups.map((group) => (
                  <section key={group.key} className="mb-14">
                    {/* 年月标题 */}
                    <div id={`timeline-year-${group.year}`} className="flex items-baseline gap-3 mb-5">
                      <h2 className="text-2xl font-bold text-white">{group.label}</h2>
                      <span className="text-white/40 text-sm">{group.photos.length} 张</span>
                      <div className="flex-1 h-px bg-gradient-to-r from-white/15 to-transparent" />
                    </div>

                    {/* 瀑布流照片 */}
                    <Masonry
                      breakpointCols={getMasonryBreakpoints(group.photos.length)}
                      className="masonry_grid"
                      columnClassName="masonry_grid_column"
                    >
                      {group.photos.map((photo) => {
                        const originalUrl = getOriginalImageUrl(photo.url, photo.original_url);
                        return (
                          <PhotoView src={originalUrl} key={photo.id}>
                            <div className="relative group mb-3 cursor-pointer overflow-hidden rounded-xl">
                              <img
                                loading="lazy"
                                decoding="async"
                                src={photo.url}
                                alt={photo.name}
                                className="w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              {/* 悬浮信息 */}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                                <div className="text-white text-xs">
                                  {new Date(photo.create_time).toLocaleDateString('zh-CN', {
                                    month: 'long',
                                    day: 'numeric',
                                  })}
                                </div>
                              </div>
                            </div>
                          </PhotoView>
                        );
                      })}
                    </Masonry>
                  </section>
                ))}

                {/* 底部哨兵：滚入视口时触发加载下一页 */}
                {hasMore && (
                  <div ref={sentinelRef} className="flex items-center justify-center py-10">
                    {isLoadingMore ? (
                      <div className="flex items-center gap-3 text-white/50">
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span className="text-sm">加载更多回忆...</span>
                      </div>
                    ) : (
                      <div className="text-white/30 text-sm">向下滚动加载更多</div>
                    )}
                  </div>
                )}

                {/* 全部加载完 */}
                {!hasMore && loaded && photos.length > 0 && (
                  <div className="text-center py-10 text-white/30 text-sm">
                    <div className="inline-flex items-center gap-2">
                      <span className="w-8 h-px bg-white/20" />
                      回忆已到尽头
                      <span className="w-8 h-px bg-white/20" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </PhotoProvider>
        </div>
      </div>
    </div>
  );
};
