import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ContentItem } from '../types';

interface ContentCardProps {
  item: ContentItem;
  onPress?: () => void;
  showRank?: boolean;
  size?: 'large' | 'medium' | 'small';
}

const { width } = Dimensions.get('window');

const ContentCard: React.FC<ContentCardProps> = ({ 
  item, 
  onPress, 
  showRank = false,
  size = 'medium' 
}) => {
  if (!item || !item.image) {
    return null;
  }

  const cardWidth = size === 'large' ? width * 0.85 : size === 'medium' ? width * 0.6 : width * 0.45;
  const cardHeight = size === 'large' ? cardWidth * 1.4 : cardWidth * 1.3;

  const hasRank = showRank && item.rank !== undefined && item.rank !== null;

  // Handle both local images (require) and remote URLs (string)
  const imageSource = typeof item.image === 'string' 
    ? { uri: item.image } 
    : item.image;

  return (
    <TouchableOpacity 
      style={[
        styles.container, 
        { width: cardWidth },
        ...(hasRank ? [styles.containerWithRank] : [])
      ]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={[styles.cardWrapper, { height: cardHeight }]}>
        {hasRank && (
          <View style={styles.backgroundRankContainer}>
            <Text style={styles.backgroundRankText}>{item.rank}</Text>
          </View>
        )}
        <View style={[
          styles.imageContainer, 
          { height: cardHeight },
          ...(hasRank ? [styles.imageContainerWithRank] : [])
        ]}>
          <Image 
            source={imageSource} 
            style={styles.image}
            resizeMode="cover"
            onError={(error) => {
              console.log('Image error:', error.nativeEvent.error);
            }}
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.gradient}
          />
          {item.isOriginal && (
            <View style={styles.originalBadge}>
              <Text style={styles.originalText}>A SHORT TALEZ ORIGINAL</Text>
            </View>
          )}
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          </View>
        </View>
      </View>
      <View style={styles.footer}>
        <Text style={styles.footerTitle} numberOfLines={1}>{item.title}</Text>
        {item.isOriginal && (
          <View style={styles.footerBadge}>
            <Text style={styles.crownIcon}>👑 </Text>
            <Text style={styles.footerBadgeText}>Short Talez Original</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 12,
  },
  containerWithRank: {
    marginLeft: 45, // Add space on the left for the rank number
  },
  cardWrapper: {
    position: 'relative',
    overflow: 'visible',
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  imageContainerWithRank: {
    marginLeft: 0, // Image starts after the number space
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  originalBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(255, 107, 157, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  originalText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  backgroundRankContainer: {
    position: 'absolute',
    left: -50,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'flex-start',
    zIndex: 0,
    width: 50,
  },
  backgroundRankText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 140,
    fontWeight: '900',
    lineHeight: 140,
    fontFamily: 'System',
    textShadowColor: 'rgba(255, 255, 255, 1)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },
  titleContainer: {
    position: 'absolute',
    bottom: 16,
    left: 12,
    right: 12,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  footer: {
    marginTop: 8,
    paddingHorizontal: 4,
  },
  footerTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  footerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crownIcon: {
    fontSize: 12,
  },
  footerBadgeText: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: '500',
  },
});

export default ContentCard;

