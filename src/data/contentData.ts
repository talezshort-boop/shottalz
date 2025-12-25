import { ContentItem, ContentSection } from '../types';

// Import thumbnail images directly - React Native handles spaces in filenames
const thumbnails = {
  thumb1: require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.39 (2).jpeg'),
  thumb2: require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.39.jpeg'),
  thumb3: require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40 (1).jpeg'),
  thumb4: require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40 (2).jpeg'),
  thumb5: require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40 (3).jpeg'),
  thumb6: require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.40.jpeg'),
  thumb7: require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.41 (1).jpeg'),
  thumb8: require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.41 (2).jpeg'),
  thumb9: require('../../Thumnails/WhatsApp Image 2025-10-17 at 12.38.41.jpeg'),
};

export const heroContent: ContentItem[] = [
  {
    id: 'hero1',
    title: 'Accidental Model',
    image: thumbnails.thumb1,
    isOriginal: true,
  },
  {
    id: 'hero2',
    title: '24 Hours Romance',
    image: thumbnails.thumb5,
    isOriginal: true,
  },
  {
    id: 'hero3',
    title: 'Breakup Confession',
    image: thumbnails.thumb2,
    isOriginal: true,
  },
  {
    id: 'hero4',
    title: 'Local Celebrity',
    image: thumbnails.thumb4,
    isOriginal: true,
  },
];

export const top10Content: ContentItem[] = [
  {
    id: 'top1',
    title: '24 Hours Romance',
    image: thumbnails.thumb5,
    isOriginal: true,
    rank: 1,
  },
  {
    id: 'top2',
    title: 'Breakup Confession',
    image: thumbnails.thumb2,
    isOriginal: true,
    rank: 2,
  },
  {
    id: 'top3',
    title: 'Local Celebrity',
    image: thumbnails.thumb4,
    isOriginal: true,
    rank: 3,
  },
];

export const loveAffairsContent: ContentItem[] = [
  {
    id: 'love1',
    title: '24 Hours Romance',
    image: thumbnails.thumb6,
    isOriginal: true,
  },
  {
    id: 'love2',
    title: 'Break Up Confession',
    image: thumbnails.thumb7,
    isOriginal: true,
  },
  {
    id: 'love3',
    title: 'Trio',
    image: thumbnails.thumb8,
    isOriginal: true,
  },
];

export const trendingContent: ContentItem[] = [
  {
    id: 'trend1',
    title: 'Local Celebrity',
    image: thumbnails.thumb4,
    isOriginal: true,
    rank: 1,
  },
  {
    id: 'trend2',
    title: '24 Hours Romance',
    image: thumbnails.thumb5,
    isOriginal: true,
    rank: 2,
  },
  {
    id: 'trend3',
    title: 'Accidental Model',
    image: thumbnails.thumb1,
    isOriginal: true,
    rank: 3,
  },
  {
    id: 'trend4',
    title: 'Breakup Confession',
    image: thumbnails.thumb2,
    isOriginal: true,
    rank: 4,
  },
];

export const originalsContent: ContentItem[] = [
  {
    id: 'orig1',
    title: 'Local Celebrity',
    image: thumbnails.thumb4,
    isOriginal: true,
  },
  {
    id: 'orig2',
    title: '24 Hours Romance',
    image: thumbnails.thumb5,
    isOriginal: true,
  },
  {
    id: 'orig3',
    title: '24 Hours Romance',
    image: thumbnails.thumb6,
    isOriginal: true,
  },
];

export const bingeWorthyContent: ContentItem[] = [
  {
    id: 'binge1',
    title: 'Break Up Confession',
    image: thumbnails.thumb7,
    isOriginal: true,
  },
  {
    id: 'binge2',
    title: 'Trio',
    image: thumbnails.thumb8,
    isOriginal: true,
  },
  {
    id: 'binge3',
    title: 'Accidental Model',
    image: thumbnails.thumb1,
    isOriginal: true,
  },
];

export const continueWatchingContent: ContentItem[] = [
  {
    id: 'continue1',
    title: '24 Hours Romance',
    image: thumbnails.thumb6,
    isOriginal: true,
  },
  {
    id: 'continue2',
    title: 'Break Up Confession',
    image: thumbnails.thumb7,
    isOriginal: true,
  },
  {
    id: 'continue3',
    title: 'Trio',
    image: thumbnails.thumb8,
    isOriginal: true,
  },
];

export const contentSections: ContentSection[] = [
  {
    id: 'top10',
    title: 'Top 10 on Short Talez',
    items: top10Content,
    showSeeAll: false,
  },
  {
    id: 'love',
    title: 'Love Affairs',
    items: loveAffairsContent,
    showSeeAll: true,
  },
  {
    id: 'trending',
    title: 'Trending Now',
    items: trendingContent,
    showSeeAll: true,
  },
  {
    id: 'originals',
    title: 'Top Short Talez Originals',
    items: originalsContent,
    showSeeAll: false,
  },
  {
    id: 'binge',
    title: 'Binge Worthy Series',
    items: bingeWorthyContent,
    showSeeAll: true,
  },
];
