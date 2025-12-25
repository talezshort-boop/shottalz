import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import ContentCard from './ContentCard';
import { ContentItem } from '../types';

interface ContentRowProps {
  items: ContentItem[];
  onItemPress?: (item: ContentItem) => void;
  showRank?: boolean;
  size?: 'large' | 'medium' | 'small';
}

const ContentRow: React.FC<ContentRowProps> = ({ 
  items, 
  onItemPress,
  showRank = false,
  size = 'medium'
}) => {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        showRank && styles.containerWithRank
      ]}
      style={styles.scrollView}
    >
      {items.map((item) => (
        <ContentCard
          key={item.id}
          item={item}
          onPress={() => onItemPress?.(item)}
          showRank={showRank}
          size={size}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    marginBottom: 24,
  },
  container: {
    paddingHorizontal: 16,
    paddingRight: 4,
  },
  containerWithRank: {
    paddingLeft: 50, // Extra padding for the first card's rank number
  },
});

export default ContentRow;

