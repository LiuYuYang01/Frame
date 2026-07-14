import type { Album } from '@/types/app/album';

export const FEATURED_ALBUM_NAME = '收藏';

/** 从有封面的相册中随机取一张作为「全部」封面 */
function pickRandomCover(albumList: Album[]): Pick<Album, 'cover' | 'original_cover'> {
  const withCover = albumList.filter((album) => album.cover);
  if (withCover.length === 0) return { cover: '', original_cover: undefined };

  const picked = withCover[Math.floor(Math.random() * withCover.length)];
  return { cover: picked.cover, original_cover: picked.original_cover };
}

/** 构建前台相册列表：全部、收藏固定在前，其余保持原顺序 */
export function buildPublicAlbumList(albumList: Album[]): Album[] {
  const featured = albumList.find((album) => album.name === FEATURED_ALBUM_NAME);
  const rest = albumList.filter((album) => album.name !== FEATURED_ALBUM_NAME);
  const randomCover = pickRandomCover(albumList);

  const allAlbum: Album = {
    id: 0,
    name: '全部',
    cover: randomCover.cover,
    original_cover: randomCover.original_cover,
    create_time: new Date().toISOString(),
    photos: [],
    photo_count: albumList.reduce((sum, album) => sum + (album.photo_count || 0), 0),
  };

  return [allAlbum, ...(featured ? [featured] : []), ...rest];
}
