import type { Album } from '@/types/app/album';

export const FEATURED_ALBUM_NAME = '收藏';

/** 构建前台相册列表：全部、收藏固定在前，其余保持原顺序 */
export function buildPublicAlbumList(albumList: Album[]): Album[] {
  const featured = albumList.find((album) => album.name === FEATURED_ALBUM_NAME);
  const rest = albumList.filter((album) => album.name !== FEATURED_ALBUM_NAME);

  const allAlbum: Album = {
    id: 0,
    name: '全部',
    cover: featured?.cover || rest[0]?.cover || '',
    create_time: new Date().toISOString(),
    photos: [],
    photo_count: albumList.reduce((sum, album) => sum + (album.photo_count || 0), 0),
  };

  return [allAlbum, ...(featured ? [featured] : []), ...rest];
}
