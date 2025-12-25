import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Dimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { ContentItem } from '../types';

const { width, height } = Dimensions.get('window');

interface VerticalVideoFeedProps {
  videos: ContentItem[];
  onVideoPress?: (item: ContentItem) => void;
  onActiveVideoChange?: (item: ContentItem, index: number) => void;
  scrollToIndex?: number; // Index to scroll to
}

interface VideoItemProps {
  item: ContentItem;
  index: number;
  isActive: boolean;
  onPress?: () => void;
}

const VideoItem: React.FC<VideoItemProps> = ({ item, isActive, onPress }) => {
  const videoRef = useRef<Video>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const isMountedRef = useRef(true);

  // Set mounted flag
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const playVideo = async () => {
      if (!isMountedRef.current) return;
      
      if (isActive && item.videoUrl && videoRef.current && isReady) {
        try {
          const status = await videoRef.current.getStatusAsync();
          if (status.isLoaded && !status.isPlaying) {
            await videoRef.current.playAsync();
            if (isMountedRef.current) {
              setIsPlaying(true);
            }
          }
        } catch (error: any) {
          // Handle play errors gracefully
          console.log('Video play error (non-critical):', error?.message || 'Unknown error');
          if (isMountedRef.current) {
            setIsPlaying(false);
          }
        }
      }
    };

    const pauseVideo = async () => {
      if (!isMountedRef.current) return;
      
      if (!isActive && videoRef.current && isReady) {
        try {
          const status = await videoRef.current.getStatusAsync();
          if (status.isLoaded && status.isPlaying) {
            await videoRef.current.pauseAsync();
            if (isMountedRef.current) {
              setIsPlaying(false);
            }
          }
        } catch (error: any) {
          // Silently handle pause errors - video might be unmounted
          console.log('Video pause error (non-critical):', error?.message || 'Unknown error');
        }
      }
    };

    if (isActive) {
      playVideo();
    } else {
      pauseVideo();
    }
  }, [isActive, item.videoUrl, isReady]);

  // Cleanup on unmount - unload video to free memory
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      const cleanup = async () => {
        try {
          if (videoRef.current) {
            const status = await videoRef.current.getStatusAsync();
            if (status.isLoaded) {
              await videoRef.current.pauseAsync();
              await videoRef.current.unloadAsync();
            }
          }
        } catch (error) {
          // Ignore cleanup errors - component is unmounting
        }
      };
      cleanup();
    };
  }, []);

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!isMountedRef.current) return;
    
    try {
      if (status.isLoaded) {
        if (isMountedRef.current) {
          setIsReady(true);
          setIsLoading(status.isBuffering || false);
        }
        if (status.didJustFinish && isActive && isMountedRef.current) {
          // Loop the video only if it's still active
          videoRef.current?.replayAsync().catch((error: any) => {
            console.log('Video replay error (non-critical):', error?.message || 'Unknown error');
          });
        }
      } else if (status.error) {
        // Handle video errors
        console.log('Video playback error:', status.error);
        if (isMountedRef.current) {
          setIsLoading(false);
          setIsReady(false);
        }
      }
    } catch (error: any) {
      console.log('Status update error (non-critical):', error?.message || 'Unknown error');
    }
  };

  const handleLoadStart = () => {
    if (isMountedRef.current) {
      setIsLoading(true);
      setIsReady(false);
    }
  };

  const handleLoad = () => {
    if (isMountedRef.current) {
      setIsReady(true);
      setIsLoading(false);
      // Auto-play if active
      if (isActive && videoRef.current) {
        videoRef.current.playAsync().catch((error: any) => {
          console.log('Initial play error (non-critical):', error?.message || 'Unknown error');
        });
      }
    }
  };

  if (!item.videoUrl) {
    return (
      <View style={styles.videoContainer}>
        <View style={styles.placeholder}>
          {/* Placeholder for videos without URL */}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.videoContainer}>
      <Video
        ref={videoRef}
        source={{ uri: item.videoUrl }}
        style={styles.video}
        resizeMode={ResizeMode.COVER}
        isLooping
        shouldPlay={false}
        isMuted={false}
        useNativeControls={false}
        onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
        onLoadStart={handleLoadStart}
        onLoad={handleLoad}
        onError={(error) => {
          console.log('Video component error (handled):', error);
          if (isMountedRef.current) {
            setIsLoading(false);
            setIsReady(false);
          }
        }}
        progressUpdateIntervalMillis={1000}
        positionMillis={0}
      />
      {isLoading && (
        <View style={styles.loadingOverlay}>
          {/* Loading indicator can be added here */}
        </View>
      )}
      {/* Video info overlay */}
      <View style={styles.infoOverlay}>
        <View style={styles.titleContainer}>
          {/* Title can be added here if needed */}
        </View>
      </View>
    </View>
  );
};

const VerticalVideoFeed: React.FC<VerticalVideoFeedProps> = ({
  videos,
  onVideoPress,
  onActiveVideoChange,
  scrollToIndex,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  // Scroll to specific index when scrollToIndex prop changes
  useEffect(() => {
    if (scrollToIndex !== undefined && scrollToIndex !== null && flatListRef.current && videos.length > 0) {
      const targetIndex = Math.max(0, Math.min(scrollToIndex, videos.length - 1));
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: targetIndex,
          animated: true,
          viewPosition: 0.5, // Center the item
        });
      }, 100);
    }
  }, [scrollToIndex, videos.length]);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      const newActiveIndex = viewableItems[0].index;
      if (newActiveIndex !== null && newActiveIndex !== activeIndex) {
        setActiveIndex(newActiveIndex);
        // Notify parent of active video change
        if (onActiveVideoChange && videos[newActiveIndex]) {
          onActiveVideoChange(videos[newActiveIndex], newActiveIndex);
        }
      }
    }
  }).current;

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50, // Video is considered visible when 50% is shown
  };

  const renderItem = ({ item, index }: { item: ContentItem; index: number }) => {
    return (
      <VideoItem
        item={item}
        index={index}
        isActive={index === activeIndex}
        onPress={() => onVideoPress?.(item)}
      />
    );
  };

  const getItemLayout = (_: any, index: number) => ({
    length: height,
    offset: height * index,
    index,
  });

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={videos}
        renderItem={renderItem}
        keyExtractor={(item, index) => item.id || `video-${index}`}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={height}
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={getItemLayout}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        windowSize={3}
        removeClippedSubviews={true}
        updateCellsBatchingPeriod={100}
        onScrollToIndexFailed={(info) => {
          // Fallback: scroll to offset if scrollToIndex fails
          const wait = new Promise(resolve => setTimeout(resolve, 500));
          wait.then(() => {
            flatListRef.current?.scrollToIndex({ index: info.index, animated: true });
          });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  videoContainer: {
    width: width,
    height: height,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: width,
    height: height,
  },
  placeholder: {
    width: width,
    height: height,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  titleContainer: {
    // Title styling can be added here
  },
});

export default VerticalVideoFeed;
