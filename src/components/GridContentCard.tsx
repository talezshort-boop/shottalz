import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ContentItem } from '../types';

interface GridContentCardProps {
  item: ContentItem;
  onPress?: () => void;
}

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2; // 2 columns with padding

const GridContentCard: React.FC<GridContentCardProps> = ({ 
  item, 
  onPress 
}) => {
  if (!item) {
    console.warn('GridContentCard: No item provided');
    return null;
  }

  const cardHeight = cardWidth * 1.4;

  // Handle both local images (require) and remote URLs (string)
  const imageSource = item.image 
    ? (typeof item.image === 'string' ? { uri: item.image } : item.image)
    : null;
  
  if (!imageSource) {
    console.warn('GridContentCard: Item missing image:', item.title || item.id);
    // Still render the card but with a placeholder
  }

  return (
    <TouchableOpacity 
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={[styles.cardWrapper, { height: cardHeight }]}>
        {item.rank && (
          <View style={styles.backgroundRankContainer}>
            <Text style={styles.backgroundRankText}>{item.rank}</Text>
          </View>
        )}
        <View style={[styles.imageContainer, { height: cardHeight }]}>
          {imageSource ? (
          <Image 
              source={imageSource} 
            style={styles.image}
            resizeMode="cover"
              onError={(error) => {
                console.warn('GridContentCard: Image failed to load:', item.title, error);
              }}
            />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons name="image-outline" size={40} color="#666666" />
              <Text style={styles.placeholderText}>No Image</Text>
            </View>
          )}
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
            <Ionicons name="diamond" size={12} color="#FFD700" />
            <Text style={styles.footerBadgeText}> Short Talez Original</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: cardWidth,
    marginBottom: 20,
  },
  cardWrapper: {
    position: 'relative',
    overflow: 'visible',
    marginBottom: 8,
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#666666',
    fontSize: 12,
    marginTop: 8,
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
    zIndex: 2,
  },
  originalText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  backgroundRankContainer: {
    position: 'absolute',
    left: -20,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'flex-start',
    zIndex: 0,
    width: 100,
  },
  backgroundRankText: {
    color: 'rgba(255, 255, 255, 0.2)',
    fontSize: 110,
    fontWeight: '900',
    lineHeight: 110,
    fontFamily: 'System',
  },
  titleContainer: {
    position: 'absolute',
    bottom: 16,
    left: 12,
    right: 12,
    zIndex: 2,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  footer: {
    paddingHorizontal: 4,
  },
  footerTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  footerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerBadgeText: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: '500',
  },
});

export default GridContentCard;
