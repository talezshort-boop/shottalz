import React, { useRef, useState, useEffect } from 'react';
import { 
  View, 
  ScrollView, 
  StyleSheet, 
  Dimensions, 
  NativeScrollEvent, 
  NativeSyntheticEvent 
} from 'react-native';
import ContentCard from './ContentCard';
import { ContentItem } from '../types';

interface HeroCarouselProps {
  items: ContentItem[];
  onItemPress?: (item: ContentItem) => void;
}

const { width } = Dimensions.get('window');
const AUTO_SCROLL_INTERVAL = 5000; // 5 seconds - slower
const AUTO_SCROLL_DIRECTION_REF = { current: 1 }; // 1 for forward, -1 for backward

const HeroCarousel: React.FC<HeroCarouselProps> = ({ items, onItemPress }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const autoScrollTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isUserScrollingRef = useRef(false);
  const scrollDirectionRef = useRef(1); // 1 = left to right, -1 = right to left

  if (!items || items.length === 0) {
    return null;
  }

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    setActiveIndex(index);
  };

  const scrollToIndex = (index: number) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        x: index * width,
        animated: true,
      });
    }
  };

  // Auto-scroll functionality - bidirectional
  useEffect(() => {
    if (items.length <= 1) return;

    const startAutoScroll = () => {
      autoScrollTimerRef.current = setInterval(() => {
        if (!isUserScrollingRef.current) {
          setActiveIndex((prevIndex) => {
            let nextIndex: number;
            
            // Determine next index based on direction
            if (scrollDirectionRef.current === 1) {
              // Moving forward (left to right)
              nextIndex = prevIndex + 1;
              if (nextIndex >= items.length) {
                // Reached end, reverse direction
                nextIndex = items.length - 2;
                scrollDirectionRef.current = -1;
              }
            } else {
              // Moving backward (right to left)
              nextIndex = prevIndex - 1;
              if (nextIndex < 0) {
                // Reached start, reverse direction
                nextIndex = 1;
                scrollDirectionRef.current = 1;
              }
            }
            
            scrollToIndex(nextIndex);
            return nextIndex;
          });
        }
      }, AUTO_SCROLL_INTERVAL);
    };

    startAutoScroll();

    return () => {
      if (autoScrollTimerRef.current) {
        clearInterval(autoScrollTimerRef.current);
      }
    };
  }, [items.length]);

  // Handle user scroll start
  const handleScrollBeginDrag = () => {
    isUserScrollingRef.current = true;
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
    }
  };

  // Handle user scroll end - resume auto-scroll with current direction
  const handleScrollEndDrag = () => {
    setTimeout(() => {
      isUserScrollingRef.current = false;
      if (items.length > 1) {
        autoScrollTimerRef.current = setInterval(() => {
          if (!isUserScrollingRef.current) {
            setActiveIndex((prevIndex) => {
              let nextIndex: number;
              
              // Determine next index based on direction
              if (scrollDirectionRef.current === 1) {
                // Moving forward (left to right)
                nextIndex = prevIndex + 1;
                if (nextIndex >= items.length) {
                  // Reached end, reverse direction
                  nextIndex = items.length - 2;
                  scrollDirectionRef.current = -1;
                }
              } else {
                // Moving backward (right to left)
                nextIndex = prevIndex - 1;
                if (nextIndex < 0) {
                  // Reached start, reverse direction
                  nextIndex = 1;
                  scrollDirectionRef.current = 1;
                }
              }
              
              scrollToIndex(nextIndex);
              return nextIndex;
            });
          }
        }, AUTO_SCROLL_INTERVAL);
      }
    }, 2000); // Resume auto-scroll after 2 seconds of user inactivity
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        scrollEventThrottle={16}
        snapToInterval={width}
        decelerationRate="fast"
      >
        {items.map((item) => (
          <View key={item.id} style={styles.slide}>
            <ContentCard 
              item={item} 
              size="large"
              onPress={() => onItemPress?.(item)}
            />
          </View>
        ))}
      </ScrollView>
      <View style={styles.indicators}>
        {items.map((_, index) => (
          <View
            key={index}
            style={[
              styles.indicator,
              index === activeIndex && styles.activeIndicator,
              { marginHorizontal: 3 },
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  slide: {
    width: width,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  activeIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
});

export default HeroCarousel;

