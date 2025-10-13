import { useState, useRef, useMemo, useCallback, memo, useEffect } from 'react';
import { motion } from 'framer-motion';

interface Photo {
  id: number;
  src: string;
  width: number;
  height: number;
  title: string;
  format: string;
  size: string;
  date: string;
  tags: string[];
}

// 生成50张图片数据（使用国内图床）
const photoList: Photo[] = [
  {
    id: 1,
    src: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba',
    width: 400,
    height: 600,
    title: 'DSCF4626',
    format: 'JPG',
    size: '8.4MB',
    date: '2024-03-15',
    tags: ['湖州', '龙之梦太湖古镇', '俄罗斯冰秀'],
  },
  {
    id: 2,
    src: 'https://images.unsplash.com/photo-1682687982501-1e58ab814714',
    width: 500,
    height: 700,
    title: 'IMG_2851',
    format: 'JPG',
    size: '6.2MB',
    date: '2024-03-16',
    tags: ['上海', '外滩', '夜景'],
  },
  {
    id: 3,
    src: 'https://images.unsplash.com/photo-1682687220063-4742bd7fd538',
    width: 450,
    height: 550,
    title: 'DSC_0123',
    format: 'RAW',
    size: '25.1MB',
    date: '2024-03-17',
    tags: ['杭州', '西湖', '春景'],
  },
  {
    id: 4,
    src: 'https://images.unsplash.com/photo-1682687982360-3fbab65f9d50',
    width: 550,
    height: 650,
    title: 'DSCF5142',
    format: 'JPG',
    size: '7.8MB',
    date: '2024-03-18',
    tags: ['北京', '故宫', '古建筑'],
  },
  {
    id: 5,
    src: 'https://images.unsplash.com/photo-1682686581498-5e85c7228119',
    width: 480,
    height: 720,
    title: 'IMG_3567',
    format: 'JPG',
    size: '9.3MB',
    date: '2024-03-19',
    tags: ['成都', '宽窄巷子', '美食'],
  },
  {
    id: 6,
    src: 'https://images.unsplash.com/photo-1682686581556-35c5e0c696c5',
    width: 600,
    height: 800,
    title: 'DSC_4789',
    format: 'JPG',
    size: '10.5MB',
    date: '2024-03-20',
    tags: ['西安', '大雁塔', '夜景'],
  },
  {
    id: 7,
    src: 'https://images.unsplash.com/photo-1682686581363-0e9c8b0f5e5f',
    width: 420,
    height: 630,
    title: 'DSCF6234',
    format: 'RAW',
    size: '28.7MB',
    date: '2024-03-21',
    tags: ['苏州', '园林', '古典'],
  },
  {
    id: 8,
    src: 'https://images.unsplash.com/photo-1682687220198-88e9bdfc6040',
    width: 520,
    height: 680,
    title: 'IMG_7892',
    format: 'JPG',
    size: '5.6MB',
    date: '2024-03-22',
    tags: ['南京', '秦淮河', '灯会'],
  },
  {
    id: 9,
    src: 'https://images.unsplash.com/photo-1682687221038-404cb8830901',
    width: 460,
    height: 690,
    title: 'DSC_9012',
    format: 'JPG',
    size: '7.2MB',
    date: '2024-03-23',
    tags: ['重庆', '洪崖洞', '夜色'],
  },
  {
    id: 10,
    src: 'https://images.unsplash.com/photo-1682687221080-5cb261c645cb',
    width: 580,
    height: 720,
    title: 'DSCF1523',
    format: 'JPG',
    size: '8.9MB',
    date: '2024-03-24',
    tags: ['广州', '小蛮腰', '城市'],
  },
  {
    id: 11,
    src: 'https://images.unsplash.com/photo-1682687220499-d9c06b872eee',
    width: 440,
    height: 660,
    title: 'IMG_4156',
    format: 'JPG',
    size: '6.8MB',
    date: '2024-03-25',
    tags: ['深圳', '海边', '日落'],
  },
  {
    id: 12,
    src: 'https://images.unsplash.com/photo-1682687220067-dced9a881b56',
    width: 490,
    height: 735,
    title: 'DSC_3421',
    format: 'RAW',
    size: '32.4MB',
    date: '2024-03-26',
    tags: ['厦门', '鼓浪屿', '建筑'],
  },
  {
    id: 13,
    src: 'https://images.unsplash.com/photo-1682686581776-b6ebee7c150e',
    width: 510,
    height: 640,
    title: 'DSCF8765',
    format: 'JPG',
    size: '7.5MB',
    date: '2024-03-27',
    tags: ['青岛', '栈桥', '海景'],
  },
  {
    id: 14,
    src: 'https://images.unsplash.com/photo-1682687220923-c58b9a4592ae',
    width: 430,
    height: 645,
    title: 'IMG_5678',
    format: 'JPG',
    size: '6.1MB',
    date: '2024-03-28',
    tags: ['大连', '星海广场', '城市'],
  },
  {
    id: 15,
    src: 'https://images.unsplash.com/photo-1682687218147-9806132dc697',
    width: 560,
    height: 700,
    title: 'DSC_6789',
    format: 'JPG',
    size: '9.2MB',
    date: '2024-03-29',
    tags: ['哈尔滨', '冰雪大世界', '冰雕'],
  },
  {
    id: 16,
    src: 'https://images.unsplash.com/photo-1682687218795-cc47690a0c1c',
    width: 475,
    height: 713,
    title: 'DSCF2345',
    format: 'JPG',
    size: '7.7MB',
    date: '2024-03-30',
    tags: ['长沙', '橘子洲', '烟花'],
  },
  {
    id: 17,
    src: 'https://images.unsplash.com/photo-1682687220849-3fc0a87079f7',
    width: 530,
    height: 795,
    title: 'IMG_8901',
    format: 'RAW',
    size: '29.8MB',
    date: '2024-04-01',
    tags: ['武汉', '黄鹤楼', '古迹'],
  },
  {
    id: 18,
    src: 'https://images.unsplash.com/photo-1682687220866-c856f566cd2b',
    width: 445,
    height: 668,
    title: 'DSC_1234',
    format: 'JPG',
    size: '6.5MB',
    date: '2024-04-02',
    tags: ['郑州', '二七塔', '地标'],
  },
  {
    id: 19,
    src: 'https://images.unsplash.com/photo-1682687221456-e4e4f7e00e25',
    width: 600,
    height: 750,
    title: 'DSCF9876',
    format: 'JPG',
    size: '10.1MB',
    date: '2024-04-03',
    tags: ['济南', '大明湖', '荷花'],
  },
  {
    id: 20,
    src: 'https://images.unsplash.com/photo-1682687221640-1e2215ae8d04',
    width: 485,
    height: 728,
    title: 'IMG_3456',
    format: 'JPG',
    size: '8.3MB',
    date: '2024-04-04',
    tags: ['石家庄', '赵州桥', '历史'],
  },
  {
    id: 21,
    src: 'https://images.unsplash.com/photo-1682687220874-2191a22d2b22',
    width: 515,
    height: 773,
    title: 'DSC_5432',
    format: 'JPG',
    size: '7.9MB',
    date: '2024-04-05',
    tags: ['天津', '意式风情街', '建筑'],
  },
  {
    id: 22,
    src: 'https://images.unsplash.com/photo-1682687218942-e15f5031641c',
    width: 470,
    height: 705,
    title: 'DSCF7654',
    format: 'RAW',
    size: '31.2MB',
    date: '2024-04-06',
    tags: ['南昌', '滕王阁', '日落'],
  },
  {
    id: 23,
    src: 'https://images.unsplash.com/photo-1682687220989-cbbb30dd230c',
    width: 540,
    height: 810,
    title: 'IMG_6789',
    format: 'JPG',
    size: '9.6MB',
    date: '2024-04-07',
    tags: ['福州', '三坊七巷', '古街'],
  },
  {
    id: 24,
    src: 'https://images.unsplash.com/photo-1682687220566-5599f8601a40',
    width: 455,
    height: 683,
    title: 'DSC_8765',
    format: 'JPG',
    size: '7.1MB',
    date: '2024-04-08',
    tags: ['合肥', '逍遥津', '公园'],
  },
  {
    id: 25,
    src: 'https://images.unsplash.com/photo-1682687220305-ce6930aa4e75',
    width: 590,
    height: 738,
    title: 'DSCF3210',
    format: 'JPG',
    size: '8.8MB',
    date: '2024-04-09',
    tags: ['南宁', '青秀山', '自然'],
  },
  {
    id: 26,
    src: 'https://images.unsplash.com/photo-1682687218792-5d7a4c035a90',
    width: 425,
    height: 638,
    title: 'IMG_9012',
    format: 'JPG',
    size: '6.4MB',
    date: '2024-04-10',
    tags: ['昆明', '滇池', '海鸥'],
  },
  {
    id: 27,
    src: 'https://images.unsplash.com/photo-1682687220849-f6d0e8c7c63b',
    width: 505,
    height: 758,
    title: 'DSC_2109',
    format: 'RAW',
    size: '27.5MB',
    date: '2024-04-11',
    tags: ['贵阳', '黔灵山', '猕猴'],
  },
  {
    id: 28,
    src: 'https://images.unsplash.com/photo-1682687221251-dd32bad5c8e4',
    width: 570,
    height: 712,
    title: 'DSCF4321',
    format: 'JPG',
    size: '9.5MB',
    date: '2024-04-12',
    tags: ['拉萨', '布达拉宫', '信仰'],
  },
  {
    id: 29,
    src: 'https://images.unsplash.com/photo-1682687220573-bc26b0b7f953',
    width: 435,
    height: 653,
    title: 'IMG_5431',
    format: 'JPG',
    size: '7.3MB',
    date: '2024-04-13',
    tags: ['兰州', '黄河', '夜景'],
  },
  {
    id: 30,
    src: 'https://images.unsplash.com/photo-1682687220161-9e63e4e59a78',
    width: 495,
    height: 743,
    title: 'DSC_6543',
    format: 'JPG',
    size: '8.1MB',
    date: '2024-04-14',
    tags: ['西宁', '塔尔寺', '宗教'],
  },
  {
    id: 31,
    src: 'https://images.unsplash.com/photo-1682687220922-fe0b8a8c78a1',
    width: 550,
    height: 825,
    title: 'DSCF8901',
    format: 'JPG',
    size: '10.2MB',
    date: '2024-04-15',
    tags: ['银川', '沙湖', '湿地'],
  },
  {
    id: 32,
    src: 'https://images.unsplash.com/photo-1682687218984-c5c42aa1e2fd',
    width: 460,
    height: 690,
    title: 'IMG_7654',
    format: 'RAW',
    size: '30.1MB',
    date: '2024-04-16',
    tags: ['呼和浩特', '大召寺', '古建'],
  },
  {
    id: 33,
    src: 'https://images.unsplash.com/photo-1682687220730-6d2d2e1c76b9',
    width: 520,
    height: 780,
    title: 'DSC_3210',
    format: 'JPG',
    size: '8.7MB',
    date: '2024-04-17',
    tags: ['乌鲁木齐', '天山', '雪景'],
  },
  {
    id: 34,
    src: 'https://images.unsplash.com/photo-1682687220951-8a45e8d81e2b',
    width: 480,
    height: 720,
    title: 'DSCF5678',
    format: 'JPG',
    size: '7.6MB',
    date: '2024-04-18',
    tags: ['海口', '骑楼老街', '南洋'],
  },
  {
    id: 35,
    src: 'https://images.unsplash.com/photo-1682687218258-5e6df32f6a6d',
    width: 575,
    height: 719,
    title: 'IMG_8765',
    format: 'JPG',
    size: '9.8MB',
    date: '2024-04-19',
    tags: ['三亚', '亚龙湾', '海滩'],
  },
  {
    id: 36,
    src: 'https://images.unsplash.com/photo-1682687221456-2e33f2f84a9b',
    width: 445,
    height: 668,
    title: 'DSC_9876',
    format: 'JPG',
    size: '6.9MB',
    date: '2024-04-20',
    tags: ['桂林', '漓江', '山水'],
  },
  {
    id: 37,
    src: 'https://images.unsplash.com/photo-1682687220769-a1e6da3e8578',
    width: 510,
    height: 765,
    title: 'DSCF1234',
    format: 'RAW',
    size: '28.3MB',
    date: '2024-04-21',
    tags: ['丽江', '古城', '纳西'],
  },
  {
    id: 38,
    src: 'https://images.unsplash.com/photo-1682687220029-7e4f27b7b1dc',
    width: 530,
    height: 795,
    title: 'IMG_2345',
    format: 'JPG',
    size: '9.1MB',
    date: '2024-04-22',
    tags: ['大理', '洱海', '日出'],
  },
  {
    id: 39,
    src: 'https://images.unsplash.com/photo-1682687218782-6d5c6f1c72e9',
    width: 465,
    height: 698,
    title: 'DSC_4567',
    format: 'JPG',
    size: '7.4MB',
    date: '2024-04-23',
    tags: ['张家界', '天门山', '玻璃栈道'],
  },
  {
    id: 40,
    src: 'https://images.unsplash.com/photo-1682687220947-4e6e6d29a39f',
    width: 585,
    height: 731,
    title: 'DSCF6789',
    format: 'JPG',
    size: '10.4MB',
    date: '2024-04-24',
    tags: ['黄山', '云海', '奇松'],
  },
  {
    id: 41,
    src: 'https://images.unsplash.com/photo-1682687221648-4c2c4e8e7f3b',
    width: 420,
    height: 630,
    title: 'IMG_5678',
    format: 'JPG',
    size: '6.7MB',
    date: '2024-04-25',
    tags: ['泰山', '日出', '登顶'],
  },
  {
    id: 42,
    src: 'https://images.unsplash.com/photo-1682687220083-8a6a8e7e7c9d',
    width: 500,
    height: 750,
    title: 'DSC_7890',
    format: 'RAW',
    size: '33.6MB',
    date: '2024-04-26',
    tags: ['华山', '险峻', '登山'],
  },
  {
    id: 43,
    src: 'https://images.unsplash.com/photo-1682687220625-e0c69e6e3a0c',
    width: 555,
    height: 694,
    title: 'DSCF8901',
    format: 'JPG',
    size: '8.6MB',
    date: '2024-04-27',
    tags: ['峨眉山', '佛教', '金顶'],
  },
  {
    id: 44,
    src: 'https://images.unsplash.com/photo-1682687218637-9c7c7e2e1e8f',
    width: 475,
    height: 713,
    title: 'IMG_9012',
    format: 'JPG',
    size: '7.8MB',
    date: '2024-04-28',
    tags: ['九寨沟', '彩池', '自然'],
  },
  {
    id: 45,
    src: 'https://images.unsplash.com/photo-1682687220156-6d2e8f2e8c1a',
    width: 490,
    height: 735,
    title: 'DSC_1235',
    format: 'JPG',
    size: '9.3MB',
    date: '2024-04-29',
    tags: ['稻城亚丁', '雪山', '藏区'],
  },
  {
    id: 46,
    src: 'https://images.unsplash.com/photo-1682687218053-8f6b7e6d8e2b',
    width: 545,
    height: 818,
    title: 'DSCF2468',
    format: 'JPG',
    size: '10.7MB',
    date: '2024-04-30',
    tags: ['婺源', '油菜花', '春天'],
  },
  {
    id: 47,
    src: 'https://images.unsplash.com/photo-1682687220391-e8c7e8e8e8e8',
    width: 430,
    height: 645,
    title: 'IMG_3579',
    format: 'RAW',
    size: '29.2MB',
    date: '2024-05-01',
    tags: ['凤凰古城', '吊脚楼', '夜景'],
  },
  {
    id: 48,
    src: 'https://images.unsplash.com/photo-1682687220784-7c8e8e8e8e8e',
    width: 565,
    height: 706,
    title: 'DSC_4680',
    format: 'JPG',
    size: '8.9MB',
    date: '2024-05-02',
    tags: ['周庄', '水乡', '古镇'],
  },
  {
    id: 49,
    src: 'https://images.unsplash.com/photo-1682687221032-c8b9a7e7e7e7',
    width: 450,
    height: 675,
    title: 'DSCF5791',
    format: 'JPG',
    size: '7.5MB',
    date: '2024-05-03',
    tags: ['乌镇', '互联网大会', '江南'],
  },
  {
    id: 50,
    src: 'https://images.unsplash.com/photo-1682687220298-4e8e8e8e8e8e',
    width: 520,
    height: 780,
    title: 'IMG_6802',
    format: 'JPG',
    size: '9.7MB',
    date: '2024-05-04',
    tags: ['敦煌', '莫高窟', '壁画'],
  },
];

// 虚拟滚动组件
const VirtualizedPhotoGrid = memo(
  ({ photos, onPhotoClick }: { photos: Photo[]; onPhotoClick: (photo: Photo) => void }) => {
    const [hoveredId, setHoveredId] = useState<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });
    const scrollTimeoutRef = useRef<number | null>(null);
    const lastScrollTopRef = useRef(0);
    const lastVisibleRangeRef = useRef({ start: 0, end: 20 });

    // 瀑布流配置
    const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

    const masonryConfig = useMemo(() => {
      const minColumnWidth = 270; // 最小列宽
      const gap = 4; // 减小间隙
      const containerWidth = windowWidth;

      // 根据最小列宽计算能放下的列数
      const columns = Math.max(1, Math.floor((containerWidth + gap) / (minColumnWidth + gap)));

      // 计算实际图片宽度，填满整个空间
      const itemWidth = (containerWidth - (columns - 1) * gap) / columns;

      return {
        columns,
        itemWidth,
        gap,
        containerWidth,
      };
    }, [windowWidth]);

    // 监听窗口大小变化
    useEffect(() => {
      const handleResize = () => {
        setWindowWidth(window.innerWidth);
      };

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }, []);

    // 获取可见的图片 - 添加预加载范围
    const visiblePhotos = useMemo(() => {
      const buffer = 5; // 预加载缓冲区
      const start = Math.max(0, visibleRange.start - buffer);
      const end = Math.min(photos.length, visibleRange.end + buffer);
      return photos.slice(start, end);
    }, [photos, visibleRange]);

    // 瀑布流布局计算
    const [masonryLayout, setMasonryLayout] = useState<Array<{ top: number; left: number; height: number }>>([]);
    const [containerHeight, setContainerHeight] = useState(0);

    useEffect(() => {
      if (visiblePhotos.length === 0) return;

      const { columns, itemWidth, gap } = masonryConfig;
      const columnHeights = new Array(columns).fill(0);
      const layout: Array<{ top: number; left: number; height: number }> = [];

      // 计算所有可见图片的布局
      visiblePhotos.forEach((photo, index) => {
        const actualIndex = visibleRange.start + index;
        const aspectRatio = photo.height / photo.width;
        const itemHeight = itemWidth * aspectRatio;

        // 找到最短的列
        const shortestColumnIndex = columnHeights.indexOf(Math.min(...columnHeights));

        // 计算位置
        const left = shortestColumnIndex * (itemWidth + gap);
        const top = columnHeights[shortestColumnIndex];

        layout[actualIndex] = { top, left, height: itemHeight };

        // 更新列高度
        columnHeights[shortestColumnIndex] += itemHeight + gap;
      });

      setMasonryLayout((prev) => {
        const newLayout = [...prev];
        layout.forEach((item, index) => {
          if (item) newLayout[index] = item;
        });
        return newLayout;
      });

      setContainerHeight(Math.max(...columnHeights));
    }, [visiblePhotos, visibleRange, masonryConfig]);

    // 优化的滚动处理 - 使用 RAF 和更智能的更新策略
    const handleScroll = useCallback(
      (e: React.UIEvent<HTMLDivElement>) => {
        const scrollTop = e.currentTarget.scrollTop;

        // 如果滚动距离变化很小，跳过更新
        if (Math.abs(scrollTop - lastScrollTopRef.current) < 10) {
          return;
        }

        lastScrollTopRef.current = scrollTop;

        if (scrollTimeoutRef.current) {
          cancelAnimationFrame(scrollTimeoutRef.current);
        }

        scrollTimeoutRef.current = requestAnimationFrame(() => {
          const viewportHeight = e.currentTarget.clientHeight;
          const buffer = 200; // 缓冲区

          // 简单的范围计算，基于滚动位置
          const start = Math.max(0, Math.floor(scrollTop / 300) * masonryConfig.columns - buffer / 300);
          const end = Math.min(
            photos.length,
            Math.ceil((scrollTop + viewportHeight) / 300) * masonryConfig.columns + buffer / 300
          );

          const newRange = { start, end };

          // 只有当范围真正改变时才更新状态
          if (
            newRange.start !== lastVisibleRangeRef.current.start ||
            newRange.end !== lastVisibleRangeRef.current.end
          ) {
            lastVisibleRangeRef.current = newRange;
            setVisibleRange(newRange);
          }
        });
      },
      [masonryConfig, photos.length]
    );

    // 预加载图片
    useEffect(() => {
      const preloadImages = () => {
        visiblePhotos.forEach((photo) => {
          const img = new Image();
          img.src = photo.src;
        });
      };

      preloadImages();
    }, [visiblePhotos]);

    // 瀑布流不需要偏移量计算

    // 优化hover处理
    const handleHoverStart = useCallback((id: number) => {
      setHoveredId(id);
    }, []);

    const handleHoverEnd = useCallback(() => {
      setHoveredId(null);
    }, []);

    return (
      <div
        ref={containerRef}
        className="w-full h-screen py-1 overflow-auto virtual-scroll-container"
        onScroll={handleScroll}
      >
        <div style={{ height: containerHeight, position: 'relative' }}>
          {visiblePhotos.map((photo, index) => {
            const actualIndex = visibleRange.start + index;
            const layout = masonryLayout[actualIndex];

            if (!layout) return null;

            return (
              <div
                key={photo.id}
                style={{
                  position: 'absolute',
                  top: layout.top,
                  left: layout.left,
                  width: masonryConfig.itemWidth,
                  height: layout.height,
                }}
              >
                <PhotoItem
                  photo={photo}
                  index={actualIndex}
                  hoveredId={hoveredId}
                  onHoverStart={() => handleHoverStart(photo.id)}
                  onHoverEnd={handleHoverEnd}
                  onClick={() => onPhotoClick(photo)}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);

// 单个照片组件 - 使用memo优化
const PhotoItem = memo(
  ({
    photo,
    index,
    hoveredId,
    onHoverStart,
    onHoverEnd,
    onClick,
  }: {
    photo: Photo;
    index: number;
    hoveredId: number | null;
    onHoverStart: () => void;
    onHoverEnd: () => void;
    onClick: () => void;
  }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [shouldLoad, setShouldLoad] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);

    // 缓存图片加载处理函数
    const handleImageLoad = useCallback(() => {
      setImageLoaded(true);
    }, []);

    const handleImageError = useCallback(() => {
      setImageError(true);
    }, []);

    // 缓存动画配置 - 优化悬停效果
    const animationConfig = useMemo(
      () => ({
        initial: { opacity: 0, scale: 0.9 },
        animate: { opacity: 1, scale: 1 },
        transition: {
          duration: 0.2,
          delay: Math.min(index * 0.005, 0.2),
          ease: [0.25, 0.1, 0.25, 1] as const,
        },
        whileHover: {
          zIndex: 10,
          transition: {
            duration: 0.3,
            ease: [0.25, 0.1, 0.25, 1] as const,
          },
        },
        whileTap: { scale: 0.98 },
      }),
      [index]
    );

    // 瀑布流样式 - 不需要固定宽高比
    const containerStyle = useMemo(
      () => ({
        width: '100%',
        height: '100%',
      }),
      []
    );

    // 缓存悬停状态
    const isHovered = hoveredId === photo.id;

    // Intersection Observer 优化图片加载
    useEffect(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setShouldLoad(true);
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '50px' } // 提前50px开始加载
      );

      if (imgRef.current) {
        observer.observe(imgRef.current);
      }

      return () => observer.disconnect();
    }, []);

    return (
      <motion.div
        {...animationConfig}
        onHoverStart={onHoverStart}
        onHoverEnd={onHoverEnd}
        onClick={onClick}
        className="relative overflow-hidden cursor-pointer group photo-item"
        style={{
          ...containerStyle,
          boxShadow: isHovered
            ? '0 20px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)'
            : '0 4px 8px rgba(0, 0, 0, 0.1)',
        }}
      >
        {/* 占位符 */}
        {!imageLoaded && !imageError && (
          <div className="w-full h-full bg-gray-800 animate-pulse flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* 错误状态 */}
        {imageError && (
          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
            <div className="text-gray-400 text-sm">加载失败</div>
          </div>
        )}

        {/* 图片 */}
        {!imageError && (
          <img
            ref={imgRef}
            src={shouldLoad ? photo.src : undefined}
            alt={photo.title}
            loading="lazy"
            decoding="async"
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={`w-full h-full object-cover transition-opacity duration-200 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* 悬停遮罩 - 底部信息布局 */}
        {imageLoaded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"
          >
            {/* 底部信息区域 */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: isHovered ? 0 : 20, opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
              className="absolute bottom-0 left-0 right-0 p-4"
            >
              {/* 文件名 */}
              <motion.h3
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: isHovered ? 0 : 10, opacity: isHovered ? 1 : 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
                className="text-white font-bold text-lg mb-2"
              >
                {photo.title}
              </motion.h3>

              {/* 文件信息 */}
              <motion.p
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: isHovered ? 0 : 10, opacity: isHovered ? 1 : 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
                className="text-gray-200 text-sm mb-3"
              >
                {photo.format} • {photo.width} × {photo.height} • {photo.size}
              </motion.p>

              {/* 标签 */}
              {photo.tags && photo.tags.length > 0 && (
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: isHovered ? 0 : 10, opacity: isHovered ? 1 : 0 }}
                  transition={{ duration: 0.3, delay: 0.4 }}
                  className="flex flex-wrap gap-2"
                >
                  {photo.tags.slice(0, 3).map((tag, index) => (
                    <motion.span
                      key={tag}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: isHovered ? 1 : 0.8, opacity: isHovered ? 1 : 0 }}
                      transition={{ duration: 0.2, delay: 0.5 + index * 0.1 }}
                      className="text-white text-xs bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full font-medium border border-white/30"
                    >
                      {tag}
                    </motion.span>
                  ))}
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </motion.div>
    );
  }
);

// 图片信息面板组件
const PhotoInfoPanel = memo(
  ({
    photo,
    isVisible,
    onClose,
    allPhotos,
    onPrevious,
    onNext,
  }: {
    photo: Photo | null;
    isVisible: boolean;
    onClose: () => void;
    allPhotos: Photo[];
    onPrevious: () => void;
    onNext: () => void;
  }) => {
    if (!photo || !isVisible) return null;

    const currentIndex = allPhotos.findIndex((p) => p.id === photo.id);
    const hasPrevious = currentIndex > 0;
    const hasNext = currentIndex < allPhotos.length - 1;

    return (
      <motion.div
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
        className="fixed top-0 right-0 w-96 h-full bg-gray-900/80 backdrop-blur-md border-l border-gray-700 z-50 overflow-y-auto"
      >
        <div className="p-6">
          {/* 关闭按钮 */}
          <button onClick={onClose} className="absolute top-1.5 right-1 text-gray-400 hover:text-blue-500 transition-colors cursor-pointer">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* 图片预览 */}
          <div className="group mb-6 mt-2.5 relative">
            <img src={photo.src} alt={photo.title} className="w-full h-64 object-cover rounded-lg" />

            {/* 左右切换按钮 */}
            <div className="group-hover:opacity-100 opacity-0 absolute inset-y-0 left-0 right-0 flex items-center justify-between px-2 transition-opacity">
              <button
                onClick={onPrevious}
                disabled={!hasPrevious}
                className={`p-2 rounded-full transition-all cursor-pointer ${
                  hasPrevious
                    ? 'bg-black/50 hover:bg-black/70 text-white'
                    : 'bg-black/20 text-gray-500 cursor-not-allowed'
                }`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <button
                onClick={onNext}
                disabled={!hasNext}
                className={`p-2 rounded-full transition-all cursor-pointer ${
                  hasNext ? 'bg-black/50 hover:bg-black/70 text-white' : 'bg-black/20 text-gray-500 cursor-not-allowed'
                }`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* 图片计数器 */}
            <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm">
              {currentIndex + 1} / {allPhotos.length}
            </div>
          </div>

          {/* 基本信息 */}
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">{photo.title}</h2>
              <p className="text-gray-300 text-sm">
                {photo.format} • {photo.width} × {photo.height} • {photo.size}
              </p>
            </div>

            {/* 拍摄日期 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">拍摄日期</h3>
              <p className="text-white">{photo.date}</p>
            </div>

            {/* 标签 */}
            {photo.tags && photo.tags.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">标签</h3>
                <div className="flex flex-wrap gap-2">
                  {photo.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="text-white text-xs bg-white/30 backdrop-blur-md px-3 py-1.5 rounded-full font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 图片链接 */}
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-2">图片链接</h3>
              <div className="bg-gray-800 p-3 rounded-lg">
                <p
                  className="text-gray-300 text-xs hover:text-blue-500 cursor-pointer break-all transition-colors duration-200"
                  onClick={() => window.open(photo.src, '_blank')}
                >
                  {photo.src}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }
);

export default () => {
  const [photos] = useState<Photo[]>(photoList);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isPanelVisible, setIsPanelVisible] = useState(false);

  // 处理图片点击
  const handlePhotoClick = useCallback((photo: Photo) => {
    setSelectedPhoto(photo);
    setIsPanelVisible(true);
  }, []);

  // 切换到上一张图片
  const handlePrevious = useCallback(() => {
    if (!selectedPhoto) return;
    const currentIndex = photos.findIndex((p) => p.id === selectedPhoto.id);
    if (currentIndex > 0) {
      setSelectedPhoto(photos[currentIndex - 1]);
    }
  }, [selectedPhoto, photos]);

  // 切换到下一张图片
  const handleNext = useCallback(() => {
    if (!selectedPhoto) return;
    const currentIndex = photos.findIndex((p) => p.id === selectedPhoto.id);
    if (currentIndex < photos.length - 1) {
      setSelectedPhoto(photos[currentIndex + 1]);
    }
  }, [selectedPhoto, photos]);

  // 关闭面板
  const handleClosePanel = useCallback(() => {
    setIsPanelVisible(false);
    setTimeout(() => {
      setSelectedPhoto(null);
    }, 300); // 等待动画完成
  }, []);

  // 键盘快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPanelVisible) return;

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
          handleClosePanel();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPanelVisible, handlePrevious, handleNext, handleClosePanel]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {/* 照片墙 */}
      <VirtualizedPhotoGrid photos={photos} onPhotoClick={handlePhotoClick} />

      {/* 图片信息面板 */}
      <PhotoInfoPanel
        photo={selectedPhoto}
        isVisible={isPanelVisible}
        onClose={handleClosePanel}
        allPhotos={photos}
        onPrevious={handlePrevious}
        onNext={handleNext}
      />
    </div>
  );
};
