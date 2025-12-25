import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Text, ActivityIndicator } from 'react-native';
import Header from '../components/Header';
import HeroCarousel from '../components/HeroCarousel';
import SectionHeader from '../components/SectionHeader';
import ContentRow from '../components/ContentRow';
import ContinueWatchingCard from '../components/ContinueWatchingCard';
import BottomNavigation from '../components/BottomNavigation';
import SeeMoreScreen from './SeeMoreScreen';
import { heroContent, contentSections, top10Content, trendingContent } from '../data/contentData';
import { ContentItem, ContentSection } from '../types';
import { getContinueWatching } from '../services/watchHistoryService';

interface HomeScreenProps {
  onNavigateToSeeMore?: (title: string, items: ContentItem[]) => void;
  activeTab?: string;
  onTabPress?: (tab: string) => void;
  onContentPress?: (item: ContentItem) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ 
  onNavigateToSeeMore,
  activeTab: propActiveTab = 'home',
  onTabPress,
  onContentPress
}) => {
  const [activeTab, setActiveTab] = useState(propActiveTab);
  const [showSeeMore, setShowSeeMore] = useState(false);
  const [seeMoreData, setSeeMoreData] = useState<{ title: string; items: ContentItem[] } | null>(null);
  const [continueWatching, setContinueWatching] = useState<ContentItem[]>([]);
  const [loadingContinueWatching, setLoadingContinueWatching] = useState(false);

  useEffect(() => {
    if (propActiveTab) {
      setActiveTab(propActiveTab);
    }
  }, [propActiveTab]);

  // Load continue watching dynamically
  useEffect(() => {
    const loadContinueWatching = async () => {
      try {
        setLoadingContinueWatching(true);
        const data = await getContinueWatching();
        console.log('HomeScreen - Loaded continue watching items:', data.length);
        data.forEach((item, index) => {
          console.log(`HomeScreen - Item ${index}:`, {
            title: item.title,
            image: item.image,
            imageType: typeof item.image,
            hasImage: !!item.image,
          });
        });
        setContinueWatching(data);
      } catch (error) {
        console.error('Failed to load continue watching:', error);
      } finally {
        setLoadingContinueWatching(false);
      }
    };

    loadContinueWatching();
  }, [propActiveTab]);

  const handleSubscribe = () => {
    console.log('Subscribe pressed');
  };

  const handleContentPress = (item: ContentItem) => {
    console.log('Content pressed:', item.title);
    onContentPress?.(item);
  };

  const handleSeeAll = (sectionId: string) => {
    const section = contentSections.find(s => s.id === sectionId);
    if (section) {
      setSeeMoreData({ title: section.title, items: section.items });
      setShowSeeMore(true);
    }
  };

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
    onTabPress?.(tab);
    console.log('Tab pressed:', tab);
  };

  const handleBackFromSeeMore = () => {
    setShowSeeMore(false);
    setSeeMoreData(null);
  };

  if (showSeeMore && seeMoreData) {
    return (
      <SeeMoreScreen
        title={seeMoreData.title}
        items={seeMoreData.items}
        onBack={handleBackFromSeeMore}
        onItemPress={handleContentPress}
      />
    );
  }

  try {
    return (
      <View style={styles.container}>
        <Header onSubscribe={handleSubscribe} />
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Hero Carousel */}
          {heroContent && heroContent.length > 0 && (
            <HeroCarousel 
              items={heroContent} 
              onItemPress={handleContentPress}
            />
          )}

          {/* Continue Watching Section - Dynamic */}
          {loadingContinueWatching ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color="#FF6B9D" />
            </View>
          ) : continueWatching && continueWatching.length > 0 ? (
            <>
              <SectionHeader title="Continue Watching" />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.continueWatchingContainer}
              >
                {continueWatching.map((item) => (
                  <ContinueWatchingCard
                    key={item.id}
                    item={item}
                    onPress={() => handleContentPress(item)}
                  />
                ))}
              </ScrollView>
            </>
          ) : null}

          {/* Top 10 Section */}
          {top10Content && top10Content.length > 0 && (
            <>
              <SectionHeader title="Top 10 on Short Talez" />
              <ContentRow 
                items={top10Content} 
                onItemPress={handleContentPress}
                showRank={true}
                size="medium"
              />
            </>
          )}

          {/* Content Sections */}
          {contentSections && contentSections.slice(1).map((section) => (
            <View key={section.id}>
              <SectionHeader 
                title={section.title}
                showSeeAll={section.showSeeAll}
                onSeeAll={() => handleSeeAll(section.id)}
              />
              <ContentRow 
                items={section.items} 
                onItemPress={handleContentPress}
                showRank={section.id === 'trending'}
                size="medium"
              />
            </View>
          ))}
        </ScrollView>
        <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
      </View>
    );
  } catch (error) {
    console.error('HomeScreen Error:', error);
    return (
      <View style={styles.container}>
        <Header onSubscribe={handleSubscribe} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error loading content</Text>
        </View>
        <BottomNavigation activeTab={activeTab} onTabPress={handleTabPress} />
      </View>
    );
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  continueWatchingContainer: {
    paddingHorizontal: 16,
    paddingRight: 4,
    marginBottom: 24,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 100,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginLeft: 12,
  },
  errorSectionContainer: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
});

export default HomeScreen;

