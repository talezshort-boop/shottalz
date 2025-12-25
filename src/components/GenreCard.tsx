import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface GenreCardProps {
  genre: {
    id: string;
    name: string;
    iconName?: keyof typeof Ionicons.glyphMap;
    image?: any;
    backgroundColor?: string;
    gradientColors?: string[];
  };
  onPress?: () => void;
}

const { width } = Dimensions.get('window');
const cardWidth = width * 0.44;
const cardHeight = cardWidth * 0.7;

const GenreCard: React.FC<GenreCardProps> = ({ genre, onPress }) => {
  const baseColor = genre.backgroundColor || '#4a148c';
  const gradientColors = genre.gradientColors || [
    baseColor,
    baseColor,
    baseColor
  ];

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.iconContainer}>
          {genre.image ? (
            <Image 
              source={genre.image} 
              style={styles.genreImage}
              resizeMode="contain"
            />
          ) : genre.iconName ? (
            <Ionicons name={genre.iconName} size={65} color="#FFFFFF" />
          ) : null}
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.genreName} numberOfLines={2}>{genre.name}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginRight: 12,
  },
  card: {
    width: cardWidth,
    height: cardHeight,
    backgroundColor: '#4a148c',
    borderRadius: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  iconContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: cardWidth * 0.55,
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 12,
    paddingLeft: 8,
  },
  textContainer: {
    position: 'absolute',
    left: 20,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    maxWidth: cardWidth * 0.38,
  },
  genreName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  genreImage: {
    width: '95%',
    height: '95%',
  },
});

export default GenreCard;
