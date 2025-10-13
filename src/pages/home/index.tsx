import { useState, useRef, useMemo, useCallback } from 'react';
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
  camera?: {
    focal?: string;
    aperture?: string;
    shutter?: string;
    iso?: string;
  };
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
    camera: { focal: '239mm', aperture: 'f/5', shutter: '1/2500s', iso: 'ISO 2000' },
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
    camera: { focal: '85mm', aperture: 'f/1.8', shutter: '1/125s', iso: 'ISO 800' },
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
    camera: { focal: '50mm', aperture: 'f/2.8', shutter: '1/500s', iso: 'ISO 400' },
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
    camera: { focal: '24mm', aperture: 'f/8', shutter: '1/250s', iso: 'ISO 200' },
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
    camera: { focal: '35mm', aperture: 'f/1.4', shutter: '1/60s', iso: 'ISO 1600' },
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
    camera: { focal: '70mm', aperture: 'f/4', shutter: '1/100s', iso: 'ISO 1000' },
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
    camera: { focal: '18mm', aperture: 'f/11', shutter: '1/200s', iso: 'ISO 100' },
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
    camera: { focal: '28mm', aperture: 'f/2', shutter: '1/30s', iso: 'ISO 3200' },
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
    camera: { focal: '16mm', aperture: 'f/5.6', shutter: '1/15s', iso: 'ISO 2500' },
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
    camera: { focal: '200mm', aperture: 'f/6.3', shutter: '1/320s', iso: 'ISO 640' },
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
    camera: { focal: '105mm', aperture: 'f/4', shutter: '1/800s', iso: 'ISO 200' },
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
    camera: { focal: '35mm', aperture: 'f/8', shutter: '1/250s', iso: 'ISO 100' },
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
    camera: { focal: '24mm', aperture: 'f/11', shutter: '1/500s', iso: 'ISO 200' },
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
    camera: { focal: '50mm', aperture: 'f/2.8', shutter: '1/160s', iso: 'ISO 400' },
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
    camera: { focal: '85mm', aperture: 'f/1.8', shutter: '1/60s', iso: 'ISO 1600' },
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
    camera: { focal: '135mm', aperture: 'f/5.6', shutter: '1/4s', iso: 'ISO 800' },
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
    camera: { focal: '24mm', aperture: 'f/8', shutter: '1/320s', iso: 'ISO 200' },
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
    camera: { focal: '70mm', aperture: 'f/4', shutter: '1/250s', iso: 'ISO 320' },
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
    camera: { focal: '100mm', aperture: 'f/2.8', shutter: '1/500s', iso: 'ISO 160' },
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
    camera: { focal: '28mm', aperture: 'f/11', shutter: '1/200s', iso: 'ISO 100' },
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
    camera: { focal: '35mm', aperture: 'f/5.6', shutter: '1/320s', iso: 'ISO 200' },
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
    camera: { focal: '16mm', aperture: 'f/8', shutter: '1/125s', iso: 'ISO 400' },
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
    camera: { focal: '50mm', aperture: 'f/2', shutter: '1/80s', iso: 'ISO 1000' },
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
    camera: { focal: '85mm', aperture: 'f/4', shutter: '1/320s', iso: 'ISO 200' },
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
    camera: { focal: '200mm', aperture: 'f/5.6', shutter: '1/640s', iso: 'ISO 320' },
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
    camera: { focal: '300mm', aperture: 'f/6.3', shutter: '1/1000s', iso: 'ISO 400' },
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
    camera: { focal: '70mm', aperture: 'f/2.8', shutter: '1/250s', iso: 'ISO 640' },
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
    camera: { focal: '24mm', aperture: 'f/11', shutter: '1/250s', iso: 'ISO 100' },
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
    camera: { focal: '35mm', aperture: 'f/1.4', shutter: '1/40s', iso: 'ISO 2000' },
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
    camera: { focal: '50mm', aperture: 'f/8', shutter: '1/160s', iso: 'ISO 200' },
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
    camera: { focal: '100mm', aperture: 'f/5.6', shutter: '1/500s', iso: 'ISO 250' },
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
    camera: { focal: '28mm', aperture: 'f/8', shutter: '1/200s', iso: 'ISO 100' },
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
    camera: { focal: '16mm', aperture: 'f/11', shutter: '1/320s', iso: 'ISO 200' },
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
    camera: { focal: '35mm', aperture: 'f/4', shutter: '1/125s', iso: 'ISO 400' },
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
    camera: { focal: '24mm', aperture: 'f/16', shutter: '1/250s', iso: 'ISO 100' },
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
    camera: { focal: '70mm', aperture: 'f/5.6', shutter: '1/400s', iso: 'ISO 200' },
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
    camera: { focal: '50mm', aperture: 'f/2.8', shutter: '1/160s', iso: 'ISO 800' },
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
    camera: { focal: '85mm', aperture: 'f/1.8', shutter: '1/800s', iso: 'ISO 200' },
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
    camera: { focal: '16mm', aperture: 'f/8', shutter: '1/200s', iso: 'ISO 400' },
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
    camera: { focal: '24mm', aperture: 'f/11', shutter: '1/125s', iso: 'ISO 320' },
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
    camera: { focal: '35mm', aperture: 'f/8', shutter: '1/250s', iso: 'ISO 200' },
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
    camera: { focal: '28mm', aperture: 'f/5.6', shutter: '1/320s', iso: 'ISO 400' },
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
    camera: { focal: '50mm', aperture: 'f/4', shutter: '1/200s', iso: 'ISO 250' },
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
    camera: { focal: '70mm', aperture: 'f/8', shutter: '1/160s', iso: 'ISO 100' },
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
    camera: { focal: '100mm', aperture: 'f/5.6', shutter: '1/500s', iso: 'ISO 200' },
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
    camera: { focal: '85mm', aperture: 'f/2.8', shutter: '1/640s', iso: 'ISO 160' },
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
    camera: { focal: '24mm', aperture: 'f/2', shutter: '1/30s', iso: 'ISO 3200' },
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
    camera: { focal: '35mm', aperture: 'f/5.6', shutter: '1/200s', iso: 'ISO 200' },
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
    camera: { focal: '50mm', aperture: 'f/4', shutter: '1/125s', iso: 'ISO 400' },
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
    camera: { focal: '28mm', aperture: 'f/8', shutter: '1/60s', iso: 'ISO 800' },
  },
];

// 虚拟滚动组件
const VirtualizedPhotoGrid = ({ photos }: { photos: Photo[] }) => {
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });

  // 计算每行高度和总高度
  const itemHeight = 300; // 估算每个图片项的高度
  const itemsPerRow = Math.floor(window.innerWidth / 300) || 3;
  const totalRows = Math.ceil(photos.length / itemsPerRow);
  const totalHeight = totalRows * itemHeight;

  // 监听滚动事件
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const scrollTop = e.currentTarget.scrollTop;
      const containerHeight = e.currentTarget.clientHeight;

      const startRow = Math.floor(scrollTop / itemHeight);
      const endRow = Math.min(Math.ceil((scrollTop + containerHeight) / itemHeight) + 1, totalRows);

      const start = Math.max(0, startRow * itemsPerRow);
      const end = Math.min(photos.length, endRow * itemsPerRow);

      setVisibleRange({ start, end });
    },
    [itemHeight, itemsPerRow, totalRows, photos.length]
  );

  // 获取可见的图片
  const visiblePhotos = useMemo(() => {
    return photos.slice(visibleRange.start, visibleRange.end);
  }, [photos, visibleRange]);

  // 计算偏移量
  const offsetY = Math.floor(visibleRange.start / itemsPerRow) * itemHeight;

  return (
    <div ref={containerRef} className="w-full h-screen overflow-auto" onScroll={handleScroll}>
      <div style={{ height: totalHeight, position: 'relative' }}>
        <div
          style={{
            transform: `translateY(${offsetY}px)`,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
          }}
        >
          <div className="grid gap-2 p-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))' }}>
            {visiblePhotos.map((photo, index) => {
              const actualIndex = visibleRange.start + index;
              return (
                <PhotoItem
                  key={photo.id}
                  photo={photo}
                  index={actualIndex}
                  hoveredId={hoveredId}
                  onHoverStart={() => setHoveredId(photo.id)}
                  onHoverEnd={() => setHoveredId(null)}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// 单个照片组件
const PhotoItem = ({
  photo,
  index,
  hoveredId,
  onHoverStart,
  onHoverEnd,
}: {
  photo: Photo;
  index: number;
  hoveredId: number | null;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.3,
        delay: index * 0.01,
        ease: 'easeOut',
      }}
      whileHover={{ scale: 1.02, zIndex: 10 }}
      onHoverStart={onHoverStart}
      onHoverEnd={onHoverEnd}
      className="relative overflow-hidden rounded-xs cursor-pointer group"
      style={{
        aspectRatio: `${photo.width} / ${photo.height}`,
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
          src={photo.src}
          alt={photo.title}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* 悬停遮罩 - 只在图片加载完成后显示 */}
      {imageLoaded && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: hoveredId === photo.id ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/70 backdrop-blur-sm"
        >
          <div className="absolute inset-0 p-4 flex flex-col justify-between">
            {/* 顶部信息 */}
            <div className="space-y-2">
              <h3 className="text-white font-bold text-xl tracking-wider">{photo.title}</h3>
              <p className="text-gray-200 text-sm font-medium">
                {photo.format} • {photo.width}×{photo.height} • {photo.size}
              </p>
            </div>

            {/* 底部信息 */}
            <div>
              {/* 拍摄参数 */}
              {photo.camera && (
                <div className="grid grid-cols-2 gap-2">
                  {photo.camera.focal && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 border border-white/20">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                      </svg>
                      <span className="text-white text-sm font-medium">{photo.camera.focal}</span>
                    </div>
                  )}
                  {photo.camera.aperture && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 border border-white/20">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" />
                        <circle cx="12" cy="12" r="4" />
                      </svg>
                      <span className="text-white text-sm font-medium">{photo.camera.aperture}</span>
                    </div>
                  )}
                  {photo.camera.shutter && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 border border-white/20">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path d="M12 8v4l3 3" />
                        <circle cx="12" cy="12" r="10" />
                      </svg>
                      <span className="text-white text-sm font-medium">{photo.camera.shutter}</span>
                    </div>
                  )}
                  {photo.camera.iso && (
                    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 border border-white/20">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <rect x="2" y="6" width="20" height="12" rx="2" />
                        <path d="M6 10h4m-4 4h4" />
                      </svg>
                      <span className="text-white text-sm font-medium">{photo.camera.iso}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default () => {
  const [photos] = useState<Photo[]>(photoList);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {/* 照片墙 */}
      <VirtualizedPhotoGrid photos={photos} />
    </div>
  );
};
