import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { ContentItem } from '../types';
import { getSeriesThumbnail } from '../services/seriesThumbnails';

interface ContinueWatchingCardProps {
  item: ContentItem;
  onPress?: () => void;
}

const { width } = Dimensions.get('window');

const ContinueWatchingCard: React.FC<ContinueWatchingCardProps> = ({ 
  item, 
  onPress 
}) => {
  const cardWidth = width * 0.45;
  const cardHeight = cardWidth * 1.3;

  // Handle both local images (require) and remote URLs (string)
  let imageSource: any = null;
  const [imageError, setImageError] = useState(false);
  
  // Determine image source
  if (item && item.image) {
    if (typeof item.image === 'string') {
      const imageUrl = item.image.trim();
      if (imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://'))) {
        imageSource = { uri: imageUrl };
      }
    } else {
      // Handle require() objects (static thumbnails)
      imageSource = item.image;
    }
  }
  
  // Fallback: Try to get static thumbnail for the series
  if (!imageSource && item?.seriesId) {
    const staticThumbnail = getSeriesThumbnail(item.seriesId, item.title);
    if (staticThumbnail) {
      imageSource = staticThumbnail;
    }
  }
  
  // Final fallback: Use placeholder
  if (!imageSource) {
    const placeholderUrl = `https://via.placeholder.com/400x600/1a1a1a/FFFFFF?text=${encodeURIComponent(item?.title || 'Continue Watching')}`;
    imageSource = { uri: placeholderUrl };
  }

  return (
    <TouchableOpacity 
      style={[styles.container, { width: cardWidth }]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={[styles.imageContainer, { height: cardHeight }]}>
        {imageSource ? (
          <Image 
            source={imageSource} 
            style={styles.image}
            resizeMode="cover"
            onError={(error) => {
              console.warn('ContinueWatchingCard: Image failed to load:', item.title, imageSource, error);
              setImageError(true);
            }}
            onLoad={() => {
              setImageError(false);
            }}
          />
        ) : (
          <View style={[styles.image, styles.placeholderContainer]}>
            <Text style={styles.placeholderText}>
              {item?.title || 'Continue Watching'}
            </Text>
          </View>
        )}
        <View style={styles.playButtonOverlay}>
          <View style={styles.playButton}>
            <View style={styles.playTriangle} />
          </View>
        </View>
        {/* Progress bar */}
        {item.progress !== undefined && item.progress > 0 && (
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${item.progress}%` }]} />
          </View>
        )}
      </View>
      {/* Description/Title below image */}
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {item.title}
        </Text>
        {item.subtitle && (
          <Text style={styles.subtitle} numberOfLines={2}>
            {item.subtitle}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 12,
  },
  imageContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
  },
  placeholderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  placeholderText: {
    color: '#888888',
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  playButtonOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  playButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 15,
    borderTopWidth: 10,
    borderBottomWidth: 10,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: '#000000',
    marginLeft: 4,
  },
  progressBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FF6B9D',
  },
  infoContainer: {
    marginTop: 8,
    paddingHorizontal: 4,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    color: '#888888',
    fontSize: 12,
    lineHeight: 16,
  },
});

export default ContinueWatchingCard;
