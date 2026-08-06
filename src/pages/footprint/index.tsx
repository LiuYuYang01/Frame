import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Modal, ModalContent, ModalHeader, ModalBody, useDisclosure } from '@heroui/react';
import type { Footprint } from '@/types/app/footprint';
import { getMapListAPI } from '@/api/footprint';
import { getAlbumPhotosAPI } from '@/api/album';
import { getOriginalImageUrl } from '@/utils/image';
import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';
import dayjs from 'dayjs';
import Masonry from 'react-masonry-css';
import Nav from '@/components/Nav';

const getMasonryBreakpoints = (imageCount: number) => {
  if (imageCount <= 1) {
    return {
      default: 1,
      1024: 1,
      700: 1,
    };
  }

  return {
    default: 3,
    1024: 2,
    700: 1,
  };
};

const mapConfig = {
  key_code: import.meta.env.VITE_GAODE_KEY || 'dad939358a9a25219a1c42c8d62cb218',
  security_code: import.meta.env.VITE_GAODE_SECURITY || 'c8c59309d679d989a8a56461956cdd38s',
};

/** 解析坐标为高德需要的 [经度, 纬度]，兼容 lat,lng 与 lng,lat 两种输入 */
const parsePosition = (position: string): [number, number] | null => {
  const parts = position.split(',').map((value) => Number(value.trim()));
  if (parts.length !== 2 || parts.some((value) => Number.isNaN(value))) {
    return null;
  }

  let [lng, lat] = parts;
  // 中国及周边：经度通常 >= 70，纬度通常 <= 54
  if (Math.abs(lng) <= 54 && Math.abs(lat) >= 70) {
    [lng, lat] = [lat, lng];
  }

  return [lng, lat];
};

const loadAMapScript = () => {
  return new Promise<any>((resolve, reject) => {
    const { key_code, security_code } = mapConfig;
    if (!key_code || !security_code) {
      reject(new Error('缺少高德地图 key 或 securityCode，请在环境变量中配置 VITE_GAODE_KEY / VITE_GAODE_SECURITY'));
      return;
    }

    if ((window as any).AMap) {
      resolve((window as any).AMap);
      return;
    }

    (window as any)._AMapSecurityConfig = { securityJsCode: security_code };

    const script = document.createElement('script');
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${key_code}&plugin=AMap.Scale,AMap.Marker,AMap.InfoWindow`;
    script.async = true;
    script.onload = () => resolve((window as any).AMap);
    script.onerror = (err) => reject(err);
    document.head.appendChild(script);
  });
};

export default function MapContainer() {
  const navigate = useNavigate();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [isDismissable, setIsDismissable] = useState(true);
  const [list, setList] = useState<Footprint[]>([]);
  const [data, setData] = useState<Footprint>({} as Footprint);
  const [isLoading, setIsLoading] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [albumImages, setAlbumImages] = useState<string[]>([]);
  const [albumLoading, setAlbumLoading] = useState(false);
  const mapRef = useRef<any>(null);
  const infoWindowRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const listRef = useRef<Footprint[]>([]);
  const onOpenRef = useRef(onOpen);
  listRef.current = list;
  onOpenRef.current = onOpen;

  useEffect(() => {
    const getFootprintList = async () => {
      try {
        setIsLoading(true);
        const { data } = await getMapListAPI();
        setList(data.result);
      } catch (error) {
        console.error('获取足迹列表失败:', error);
        setList([]);
      } finally {
        setIsLoading(false);
      }
    };

    getFootprintList();
  }, []);

  useEffect(() => {
    let cancelled = false;

    loadAMapScript()
      .then((AMap) => {
        if (cancelled || mapRef.current) return;

        const map = new AMap.Map('container', {
          mapStyle: 'amap://styles/grey',
          viewMode: '3D',
          zoom: 4.8,
          center: [105.625368, 37.746599],
        });

        const infoWindow = new AMap.InfoWindow({
          offset: new AMap.Pixel(0, -30),
          autoMove: true,
          anchor: 'bottom-center',
          isCustom: true,
        });

        map.on('click', () => {
          infoWindow.close();
        });

        map.on('complete', () => {
          map.resize();
        });

        mapRef.current = map;
        infoWindowRef.current = infoWindow;
        setMapReady(true);
      })
      .catch((error) => {
        console.error('地图加载失败:', error);
      });

    const handleOpenModal = (event: Event) => {
      const button = event.target as HTMLElement;
      const id = button.getAttribute('data-id');
      if (!id) return;

      const targetData = listRef.current.find((item) => item.id === Number(id));
      if (targetData) {
        setData(targetData);
        onOpenRef.current();
      }
    };

    document.addEventListener('openModal', handleOpenModal);

    return () => {
      cancelled = true;
      document.removeEventListener('openModal', handleOpenModal);
      markersRef.current.forEach((marker) => marker.setMap(null));
      markersRef.current = [];
      infoWindowRef.current?.close();
      infoWindowRef.current = null;
      mapRef.current?.destroy();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const infoWindow = infoWindowRef.current;
    if (!mapReady || !map || !infoWindow) return;

    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    const positions: [number, number][] = [];

    list.forEach((footprint) => {
      if (!footprint.position) return;

      const position = parsePosition(footprint.position);
      if (!position) return;

      positions.push(position);
      const coverImage = footprint.cover || footprint.album_cover;

      const marker = new (window as any).AMap.Marker({
        position,
        map,
        content: coverImage
          ? `
            <div style="display: flex; justify-content: center; align-items: center; background-color: #fff; width: 25px; height: 25px; border-radius: 50%; overflow: hidden; box-shadow: 0 0 5px 1px rgba(255, 255, 255, 0.4); animation: pulse 2s infinite;">
              <img loading="lazy" decoding="async" src="${coverImage}" alt="" style="width: 90%; height: 90%; border-radius: 50%;">
            </div>
            <style>
              @keyframes pulse {
                0% { box-shadow: 0 0 5px 1px rgba(255, 255, 255, 0.4); }
                50% { box-shadow: 0 0 10px 2px rgba(255, 255, 255, 0.7); }
                100% { box-shadow: 0 0 5px 1px rgba(255, 255, 255, 0.4); }
              }
            </style>
          `
          : undefined,
      });

      marker.on('click', () => {
        const content = `
            <div style="border-radius: 12px; overflow: hidden; width: 240px; margin-top: 25px; margin-left: 20px;">
              <div style="position: relative; width: 100%; padding-bottom: 100%; overflow: hidden; border-radius: 12px;">
                <img loading="lazy" decoding="async" src="${coverImage || ''}" alt="" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover;">
                <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.4); padding: 20px; display: flex; flex-direction: column;">
                  <h2 style="color: white; margin: 0; font-size: 24px; font-weight: 600; margin-bottom: 12px;">${footprint.title}</h2>
                  
                  <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px;">
                    <div style="display: flex; align-items: center; color: rgba(255,255,255,0.8); font-size: 13px;">
                      <span>
                        <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; margin-right: 6px; fill: currentColor;">
                          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z"/>
                        </svg>
                      </span>
                      <span>${dayjs(footprint.create_time).format('YYYY-MM-DD HH:mm')}</span>
                    </div>

                    <div style="display: flex; align-items: center; color: rgba(255,255,255,0.8); font-size: 13px;">
                      <span>
                        <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; margin-right: 6px; fill: currentColor;">
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                        </svg>
                      </span>
                      <span>${footprint.address || ''}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div style="margin-top: 5px; border-radius: 12px; overflow: hidden;">
                <button 
                  data-id="${footprint.id}"
                  onclick="document.querySelector('[data-id=\\'${footprint.id}\\']').dispatchEvent(new CustomEvent('openModal', {bubbles: true}))"
                  style="display: flex; width: 100%; padding: 12px; background: rgba(255,255,255,0.2); backdrop-filter: blur(5px); border: none; color: white; font-size: 14px; cursor: pointer; align-items: center; justify-content: center; transition: all 0.3s ease;"
                  onmouseover="this.style.background='rgba(255,255,255,0.35)'; this.style.transform='scale(1.05)';"
                  onmouseout="this.style.background='rgba(255,255,255,0.2)'; this.style.transform='scale(1)';"
                >
                  查看更多 
                  <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; margin-left: 4px; fill: currentColor;">
                    <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
                  </svg>
                </button>
              </div>
            </div>
          `;

        infoWindow.setContent(content);
        infoWindow.open(map, marker.getPosition());
        setData(footprint);
        map.setCenter(marker.getPosition());
        map.setZoom(15);
      });

      markersRef.current.push(marker);
    });

    if (positions.length === 1) {
      map.setCenter(positions[0]);
      map.setZoom(12);
    } else if (positions.length > 1) {
      map.setFitView(markersRef.current, false, [80, 80, 80, 80]);
    }
  }, [mapReady, list]);

  // 弹窗打开时，根据关联相册加载照片
  useEffect(() => {
    if (!isOpen) {
      setAlbumImages([]);
      return;
    }

    const albumId = data?.album_id;
    if (!albumId) {
      setAlbumImages([]);
      return;
    }

    let cancelled = false;
    const loadAlbumImages = async () => {
      try {
        setAlbumLoading(true);
        const { data: resData } = await getAlbumPhotosAPI(albumId);
        if (cancelled) return;
        const urls = (resData.result || [])
          .map((photo) => getOriginalImageUrl(photo.url, photo.original_url))
          .filter(Boolean);
        setAlbumImages(urls);
      } catch (error) {
        console.error('加载相册照片失败:', error);
        if (!cancelled) setAlbumImages([]);
      } finally {
        if (!cancelled) setAlbumLoading(false);
      }
    };

    loadAlbumImages();

    return () => {
      cancelled = true;
    };
  }, [isOpen, data?.album_id]);

  const handleViewFullAlbum = () => {
    if (data?.album_id) {
      onOpenChange();
      navigate(`/photo/${data.album_id}`);
    }
  };

  return (
    <>
      <Nav />

      {/* 加载状态 */}
      {isLoading && (
        <div className="fixed inset-0 bg-white/5 hover:bg-white/20 backdrop-blur-md flex items-center justify-center z-50">
          <div className="rounded-2xl p-8 flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <div className="text-white text-lg">加载中...</div>
          </div>
        </div>
      )}

      {/* 地图容器 */}
      <div id="container" className="relative w-full h-screen"></div>

      {/* 详情弹窗 */}
      <Modal
        size="4xl"
        backdrop="opaque"
        isDismissable={isDismissable}
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (isDismissable || !open) onOpenChange();
        }}
        classNames={{
          backdrop: 'bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20',
        }}
      >
        <ModalContent className="bg-[rgba(36,40,45,0.9)]">
          {() => (
            <>
              <ModalHeader className="flex flex-col gap-1 text-center pb-2 text-white">{data?.title}</ModalHeader>
              <ModalBody>
                <div className="flex flex-col">
                  <div className="flex flex-col justify-between w-full mb-8">
                    <p className="overflow-auto max-h-[210px] text-[#d6d6d6] px-[5px]">{data?.content}</p>
                  </div>

                  <div
                    className={`overflow-auto flex justify-center w-full ${albumImages.length !== 1 ? 'max-h-96' : ''} mb-5`}
                  >
                    {albumLoading ? (
                      <div className="flex items-center justify-center py-10">
                        <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                      </div>
                    ) : albumImages.length > 0 ? (
                      <PhotoProvider
                        speed={() => 800}
                        easing={(type) =>
                          type === 2 ? 'cubic-bezier(0.36, 0, 0.66, -0.56)' : 'cubic-bezier(0.34, 1.56, 0.64, 1)'
                        }
                        onVisibleChange={(visible) => {
                          setIsDismissable(!visible);
                        }}
                      >
                        <Masonry
                          breakpointCols={getMasonryBreakpoints(albumImages.length)}
                          className="masonry_grid"
                          columnClassName="masonry_grid_column"
                        >
                          {albumImages.map((item, index) => (
                            <PhotoView src={item} key={index}>
                              <img loading="lazy" decoding="async" src={item} alt="" className="rounded-2xl w-full aspect-[4/3] object-cover mb-3 cursor-pointer" />
                            </PhotoView>
                          ))}
                        </Masonry>
                      </PhotoProvider>
                    ) : (
                      <div className="flex items-center justify-center py-10 text-white/50">暂无照片</div>
                    )}
                  </div>

                  {data?.album_id && (
                    <div className="flex justify-center mb-3">
                      <button
                        onClick={handleViewFullAlbum}
                        className="flex items-center gap-1 px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-all duration-200 border border-white/20 cursor-pointer"
                      >
                        查看完整相册
                        {data?.album_name && <span className="text-white/70">· {data.album_name}</span>}
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                          <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
