export interface SeriesInfo {
  totalEpisodes?: number;
  season?: number;
  region?: string;
}

export interface ContentItem {
  id: string;
  title: string;
  subtitle?: string;
  image: any; // Can be require() object or URL string
  isOriginal?: boolean;
  rank?: number;
  category?: string;
  videoUrl?: string; // Video URL for episodes
  seriesId?: string; // Series identifier (e.g., '10th-class', '24-hours-romance')
  seriesInfo?: SeriesInfo; // Series metadata
  progress?: number; // Watch progress (0-100) for continue watching
}

export interface ContentSection {
  id: string;
  title: string;
  items: ContentItem[];
  showSeeAll?: boolean;
}

