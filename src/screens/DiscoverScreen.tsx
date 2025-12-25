import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Platform, StatusBar } from 'react-native';
import VerticalVideoFeed from '../components/VerticalVideoFeed';
import BottomNavigation from '../components/BottomNavigation';
import { ContentItem } from '../types';
import { fetchAllSeriesMixed, fetch24HoursRomanceSeries, fetch10thClassAndPregnantSeries, fetchBreakupConfessionSeries, fetchAccidentalModelSeries, fetchLocalCelebritySeries } from '../services/api';

interface DiscoverScreenProps {
  activeTab?: string;
  onTabPress?: (tab: string) => void;
  onContentPress?: (item: ContentItem) => void;
  selectedSeries?: string; // '24-hours-romance' or '10th-class' or 'breakup-confession' or 'accidental-model' or 'local-celebrity' or undefined for mixed
}

const DiscoverScreen: React.FC<DiscoverScreenProps> = ({
  activeTab = 'discover',
  onTabPress,
  onContentPress,
  selectedSeries,
}) => {
  const [videos, setVideos] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadVideos = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('DiscoverScreen: Starting to load videos...', selectedSeries);
        
        let data: ContentItem[] = [];
        
        if (selectedSeries === '24-hours-romance') {
          data = await fetch24HoursRomanceSeries();
        } else if (selectedSeries === '10th-class') {
          data = await fetch10thClassAndPregnantSeries();
        } else if (selectedSeries === 'breakup-confession') {
          data = await fetchBreakupConfessionSeries();
        } else if (selectedSeries === 'accidental-model') {
          data = await fetchAccidentalModelSeries();
        } else if (selectedSeries === 'local-celebrity') {
          data = await fetchLocalCelebritySeries();
        } else {
          // Mixed/random of all series
          data = await fetchAllSeriesMixed();
        }
        
        console.log('DiscoverScreen: Received', data.length, 'videos');
        setVideos(data);
        
        if (data.length === 0) {
          console.warn('DiscoverScreen: No videos returned from API');
          setError('No videos available from the API');
        }
      } catch (err: any) {
        console.error('DiscoverScreen: Failed to load videos:', err);
        const errorMessage = err?.message || 'Failed to load videos. Please try again.';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadVideos();
  }, [selectedSeries]);

  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;
  const paddingTop = Platform.OS === 'ios' ? 12 : statusBarHeight + 8;

  const handleContentPress = (item: ContentItem) => {
    console.log('Video pressed:', item.title);
    onContentPress?.(item);
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FF6B9D" />
          <Text style={styles.loadingText}>Loading videos...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorDetail}>Check console for details</Text>
        </View>
      ) : videos.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No videos available</Text>
          <Text style={styles.emptySubtext}>The API returned no videos</Text>
        </View>
      ) : (
        <VerticalVideoFeed
          videos={videos}
          onVideoPress={handleContentPress}
        />
      )}

      <View style={styles.bottomNavContainer}>
        <BottomNavigation activeTab={activeTab} onTabPress={onTabPress} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
    backgroundColor: '#0a0a0a',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
  },
  errorText: {
    color: '#FF6B9D',
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    color: '#888888',
    fontSize: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    color: '#666666',
    fontSize: 14,
  },
  errorDetail: {
    color: '#888888',
    fontSize: 12,
    marginTop: 8,
  },
  bottomNavContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
});

export default DiscoverScreen;
