import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentItem } from '../types';
import { getSeriesThumbnail } from './seriesThumbnails';

const WATCH_HISTORY_KEY = '@short_talex_watch_history';

export interface WatchHistoryItem {
  contentId: string;
  seriesId?: string;
  seriesTitle?: string;
  episodeTitle: string;
  episodeDescription?: string;
  videoUrl: string;
  imageUrl?: string;
  watchedAt: number;
  progress: number; // 0-100, percentage watched
  duration?: number; // total duration in seconds
}

export const addToWatchHistory = async (item: WatchHistoryItem): Promise<void> => {
  try {
    const historyJson = await AsyncStorage.getItem(WATCH_HISTORY_KEY);
    const history: WatchHistoryItem[] = historyJson ? JSON.parse(historyJson) : [];
    
    // Remove existing entry for this content if it exists
    const filteredHistory = history.filter(h => h.contentId !== item.contentId);
    
    // Add new entry at the beginning
    filteredHistory.unshift(item);
    
    // Keep only last 50 items
    const limitedHistory = filteredHistory.slice(0, 50);
    
    await AsyncStorage.setItem(WATCH_HISTORY_KEY, JSON.stringify(limitedHistory));
  } catch (error) {
    console.error('Error adding to watch history:', error);
    throw error;
  }
};

export const updateWatchProgress = async (
  contentId: string,
  progress: number,
  duration?: number
): Promise<void> => {
  try {
    const historyJson = await AsyncStorage.getItem(WATCH_HISTORY_KEY);
    const history: WatchHistoryItem[] = historyJson ? JSON.parse(historyJson) : [];
    
    const itemIndex = history.findIndex(h => h.contentId === contentId);
    if (itemIndex !== -1) {
      history[itemIndex].progress = progress;
      if (duration) {
        history[itemIndex].duration = duration;
      }
      history[itemIndex].watchedAt = Date.now();
      await AsyncStorage.setItem(WATCH_HISTORY_KEY, JSON.stringify(history));
    }
  } catch (error) {
    console.error('Error updating watch progress:', error);
    throw error;
  }
};

export const getWatchHistory = async (): Promise<WatchHistoryItem[]> => {
  try {
    const historyJson = await AsyncStorage.getItem(WATCH_HISTORY_KEY);
    return historyJson ? JSON.parse(historyJson) : [];
  } catch (error) {
    console.error('Error getting watch history:', error);
    return [];
  }
};

export const getContinueWatching = async (): Promise<ContentItem[]> => {
  try {
    const history = await getWatchHistory();
    
    // Group by series and get the most recent episode for each series
    const seriesMap = new Map<string, WatchHistoryItem>();
    
    history.forEach(item => {
      if (item.seriesId && item.progress < 90) { // Only include if not finished (less than 90%)
        const existing = seriesMap.get(item.seriesId);
        if (!existing || item.watchedAt > existing.watchedAt) {
          seriesMap.set(item.seriesId, item);
        }
      }
    });
    
    // Convert to ContentItem format
    const continueWatching: ContentItem[] = Array.from(seriesMap.values())
      .slice(0, 10) // Limit to 10 items
      .map(item => {
        // Always use static thumbnails for continue watching
        const staticThumbnail = getSeriesThumbnail(item.seriesId, item.seriesTitle);
        
        if (staticThumbnail) {
          // Use static thumbnail (require object) directly
          return {
            id: item.contentId,
            title: item.seriesTitle || item.episodeTitle,
            subtitle: item.episodeDescription,
            image: staticThumbnail, // Use require() object directly
            videoUrl: item.videoUrl,
            seriesId: item.seriesId,
            progress: item.progress,
          };
        }
        
        // Fallback to placeholder if no static thumbnail found
        const placeholderUrl = `https://via.placeholder.com/400x600/1a1a1a/FFFFFF?text=${encodeURIComponent(item.seriesTitle || item.episodeTitle)}`;
        return {
          id: item.contentId,
          title: item.seriesTitle || item.episodeTitle,
          subtitle: item.episodeDescription,
          image: placeholderUrl,
          videoUrl: item.videoUrl,
          seriesId: item.seriesId,
          progress: item.progress,
        };
      });
    
    return continueWatching;
  } catch (error) {
    console.error('Error getting continue watching:', error);
    return [];
  }
};

export const clearWatchHistory = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(WATCH_HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing watch history:', error);
    throw error;
  }
};
