import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentItem } from '../types';

const FAVORITES_KEY = '@short_talex_favorites';

export const getFavorites = async (): Promise<ContentItem[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(FAVORITES_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (error) {
    console.error('Error getting favorites:', error);
    return [];
  }
};

export const addToFavorites = async (item: ContentItem): Promise<boolean> => {
  try {
    const favorites = await getFavorites();
    const exists = favorites.some(fav => fav.id === item.id);
    
    if (!exists) {
      favorites.push(item);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error adding to favorites:', error);
    return false;
  }
};

export const removeFromFavorites = async (itemId: string): Promise<boolean> => {
  try {
    const favorites = await getFavorites();
    const filtered = favorites.filter(fav => fav.id !== itemId);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error removing from favorites:', error);
    return false;
  }
};

export const isFavorite = async (itemId: string): Promise<boolean> => {
  try {
    const favorites = await getFavorites();
    return favorites.some(fav => fav.id === itemId);
  } catch (error) {
    console.error('Error checking favorite:', error);
    return false;
  }
};
