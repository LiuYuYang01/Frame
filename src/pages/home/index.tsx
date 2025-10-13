import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface Photo {
  id: number;
  src: string;
  width: number;
  height: number;
  alt: string;
}

// 生成50张真实的高清图片（使用Unsplash）
const generatePhotos = (): Photo[] => {
  const topics = [
    'fireworks',
    'night',
    'stage',
    'performance',
    'lights',
    'festival',
    'celebration',
    'culture',
    'architecture',
    'concert',
    'dance',
    'theater',
    'traditional',
    'colorful',
    'art',
  ];

  return Array.from({ length: 50 }, (_, i) => {
    const topic = topics[i % topics.length];
    const width = 400 + Math.floor(Math.random() * 200);
    const height = 500 + Math.floor(Math.random() * 300);

    return {
      id: i + 1,
      src: `https://picsum.photos/seed/${topic}-${i}/${width}/${height}`,
      width,
      height,
      alt: `${topic} photo ${i + 1}`,
    };
  });
};

export default () => {
  const [photos] = useState<Photo[]>(generatePhotos());
  const [columns, setColumns] = useState(2);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 响应式列数（移动端最低 2 列）
  useEffect(() => {
    const updateColumns = () => {
      const width = window.innerWidth;
      if (width < 768) setColumns(2);
      else if (width < 1024) setColumns(3);
      else if (width < 1536) setColumns(4);
      else setColumns(5);
    };

    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => window.removeEventListener('resize', updateColumns);
  }, []);

  // 将照片分配到各列
  const distributePhotos = () => {
    const cols: Photo[][] = Array.from({ length: columns }, () => []);
    const colHeights = Array(columns).fill(0);

    photos.forEach((photo) => {
      const minHeightIndex = colHeights.indexOf(Math.min(...colHeights));
      cols[minHeightIndex].push(photo);
      colHeights[minHeightIndex] += photo.height / photo.width;
    });

    return cols;
  };

  const photoColumns = distributePhotos();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {/* 瀑布流照片墙 */}
      <div ref={containerRef} className="max-w-[2000px] mx-auto px-4 py-8">
        <div className="flex gap-4 items-start">
          {photoColumns.map((column, columnIndex) => (
            <div key={columnIndex} className="flex-1 flex flex-col gap-4">
              {column.map((photo, index) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: columnIndex * 0.1 + index * 0.05,
                    ease: 'easeOut',
                  }}
                  whileHover={{ scale: 1.02, zIndex: 10 }}
                  onHoverStart={() => setHoveredId(photo.id)}
                  onHoverEnd={() => setHoveredId(null)}
                  className="relative overflow-hidden rounded-lg cursor-pointer group"
                  style={{
                    aspectRatio: `${photo.width} / ${photo.height}`,
                  }}
                >
                  {/* 图片 */}
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />

                  {/* 悬停遮罩 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: hoveredId === photo.id ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end p-4"
                  >
                    <div className="text-white">
                      <p className="font-semibold text-lg capitalize">{photo.alt}</p>
                      <p className="text-sm text-gray-300">
                        {photo.width} × {photo.height}
                      </p>
                    </div>
                  </motion.div>

                  {/* 光晕效果 */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: hoveredId === photo.id ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      boxShadow: '0 0 30px rgba(251, 146, 60, 0.5), 0 0 60px rgba(236, 72, 153, 0.3)',
                    }}
                  />
                </motion.div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
