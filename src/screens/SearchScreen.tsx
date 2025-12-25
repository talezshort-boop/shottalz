import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ContentCard from '../components/ContentCard';
import GenreCard from '../components/GenreCard';
import BottomNavigation from '../components/BottomNavigation';
import { 
  heroContent, 
  trendingContent, 
  loveAffairsContent,
  top10Content,
  originalsContent,
  bingeWorthyContent,
  continueWatchingContent
} from '../data/contentData';
import { ContentItem } from '../types';

interface SearchScreenProps {
  activeTab?: string;
  onTabPress?: (tab: string) => void;
  onContentPress?: (item: ContentItem) => void;
}

const SearchScreen: React.FC<SearchScreenProps> = ({
  activeTab = 'search',
  onTabPress,
  onContentPress,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;
  const paddingTop = Platform.OS === 'ios' ? 12 : statusBarHeight + 8;

  // Get all content items for search (deduplicated by id)
  const allContent = useMemo(() => {
    const allItems = [
      ...heroContent,
      ...top10Content,
      ...trendingContent,
      ...loveAffairsContent,
      ...originalsContent,
      ...bingeWorthyContent,
      ...continueWatchingContent,
    ];
    // Remove duplicates by id
    const uniqueItems = allItems.filter((item, index, self) =>
      index === self.findIndex((t) => t.id === item.id)
    );
    return uniqueItems;
  }, []);

  // Filter content based on search query
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) {
      return [];
    }
    const query = searchQuery.toLowerCase().trim();
    return allContent.filter(item => 
      item.title.toLowerCase().includes(query) ||
      (item.subtitle && item.subtitle.toLowerCase().includes(query))
    );
  }, [searchQuery, allContent]);

  const popularSearches = [...heroContent, ...trendingContent.slice(0, 2)];
  const recommendations = [...loveAffairsContent, ...trendingContent.slice(2, 4)];

  const genres = [
    { 
      id: 'drama', 
      name: 'Drama', 
      image: require('../../ChatGPT Image Dec 3, 2025, 11_45_14 PM.png'),
      backgroundColor: '#b24c16',
      gradientColors: ['#b24c16', '#d2691e', '#cd853f']
    },
    { 
      id: 'romcom', 
      name: 'Rom-Com', 
      image: require('../../ChatGPT Image Dec 4, 2025, 12_02_16 AM.png'),
      backgroundColor: '#4a148c',
      gradientColors: ['#4a148c', '#6a1b9a', '#7b1fa2']
    },
    { 
      id: 'action', 
      name: 'Action', 
      iconName: 'flash-outline' as keyof typeof Ionicons.glyphMap,
      backgroundColor: '#4a148c',
      gradientColors: ['#4a148c', '#6a1b9a', '#7b1fa2']
    },
    { 
      id: 'thriller', 
      name: 'Thriller', 
      image: require('../../ChatGPT Image Dec 4, 2025, 12_42_01 AM.png'),
      backgroundColor: '#4a148c',
      gradientColors: ['#4a148c', '#6a1b9a', '#7b1fa2']
    },
    { 
      id: 'comedy', 
      name: 'Comedy', 
      image: require('../../ChatGPT Image Dec 4, 2025, 12_28_44 AM.png'),
      backgroundColor: '#4a148c',
      gradientColors: ['#4a148c', '#6a1b9a', '#7b1fa2']
    },
  ];

  const handleContentPress = (item: ContentItem) => {
    onContentPress?.(item);
    console.log('Content pressed:', item.title);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop }]}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#888888" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search shows, genres, tags..."
            placeholderTextColor="#888888"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
              activeOpacity={0.7}
            >
              <Ionicons name="close-circle" size={20} color="#888888" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {searchQuery.trim() ? (
          /* Search Results Section */
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {searchResults.length > 0 
                ? `Search Results (${searchResults.length})` 
                : 'No Results Found'}
            </Text>
            {searchResults.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalScroll}
              >
                {searchResults.map((item) => (
                  <ContentCard
                    key={item.id}
                    item={item}
                    onPress={() => handleContentPress(item)}
                    size="medium"
                  />
                ))}
              </ScrollView>
            ) : (
              <View style={styles.noResultsContainer}>
                <Ionicons name="search-outline" size={48} color="#888888" />
                <Text style={styles.noResultsText}>
                  No content found for "{searchQuery}"
                </Text>
                <Text style={styles.noResultsSubtext}>
                  Try searching with different keywords
                </Text>
              </View>
            )}
          </View>
        ) : (
          <>
            {/* Popular Searches Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Popular Searches</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalScroll}
              >
                {popularSearches.map((item) => (
                  <ContentCard
                    key={item.id}
                    item={item}
                    onPress={() => handleContentPress(item)}
                    size="medium"
                  />
                ))}
              </ScrollView>
            </View>

            {/* Popular Genres Section - Hidden */}
            {/* <View style={styles.section}>
              <Text style={styles.sectionTitle}>Popular Genres</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalScroll}
              >
                {genres.map((genre) => (
                  <GenreCard
                    key={genre.id}
                    genre={genre}
                    onPress={() => console.log('Genre pressed:', genre.name)}
                  />
                ))}
              </ScrollView>
            </View> */}

            {/* Recommendations for you Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recommendations for you</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalScroll}
              >
                {recommendations.map((item) => (
                  <ContentCard
                    key={item.id}
                    item={item}
                    onPress={() => handleContentPress(item)}
                    size="medium"
                  />
                ))}
              </ScrollView>
            </View>
          </>
        )}
      </ScrollView>

      <BottomNavigation activeTab={activeTab} onTabPress={onTabPress} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#0a0a0a',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 8,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    padding: 0,
    marginRight: 8,
  },
  clearButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  horizontalScroll: {
    paddingHorizontal: 16,
    paddingRight: 4,
  },
  noResultsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 16,
  },
  noResultsText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  noResultsSubtext: {
    color: '#888888',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});

export default SearchScreen;
