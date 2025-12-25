import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  StatusBar,
  Share,
  Dimensions,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import VerticalVideoFeed from '../components/VerticalVideoFeed';
import { ContentItem } from '../types';
import { fetch24HoursRomanceSeries, fetch10thClassAndPregnantSeries, fetchBreakupConfessionSeries, fetchAccidentalModelSeries, fetchLocalCelebritySeries } from '../services/api';
import { addToFavorites, removeFromFavorites, isFavorite } from '../services/favoritesService';
import { addToWatchHistory } from '../services/watchHistoryService';
import { getSeriesThumbnail } from '../services/seriesThumbnails';

const { width, height } = Dimensions.get('window');

interface SeriesDetailScreenProps {
  seriesTitle: string;
  seriesId?: string;
  onBack: () => void;
  onEpisodePress?: (episode: ContentItem) => void;
  initialEpisode?: ContentItem; // Episode to play initially
}

const SeriesDetailScreen: React.FC<SeriesDetailScreenProps> = ({
  seriesTitle,
  seriesId,
  onBack,
  onEpisodePress,
  initialEpisode,
}) => {
  const [episodes, setEpisodes] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [showEpisodesList, setShowEpisodesList] = useState(false);
  const [currentEpisode, setCurrentEpisode] = useState<ContentItem | null>(null);
  const [scrollToEpisodeIndex, setScrollToEpisodeIndex] = useState<number | undefined>(undefined);
  const [isFavorited, setIsFavorited] = useState(false);
  const [seriesInfo, setSeriesInfo] = useState<{
    totalEpisodes: number;
    season?: number;
    region?: string;
  } | null>(null);
  const [seriesImage, setSeriesImage] = useState<string | undefined>(undefined);

  useEffect(() => {
    const loadSeries = async () => {
      try {
        setLoading(true);
        setError(null);

        let data: ContentItem[] = [];
        let info: any = null;

        let rawApiData: any = null;
        
        if (seriesId === '24-hours-romance' || seriesTitle.includes('24 Hours Romance')) {
          data = await fetch24HoursRomanceSeries();
          // Extract series info from first episode if available
          info = data[0]?.seriesInfo || {
            totalEpisodes: data.length,
            season: 1, // Default from API response
          };
        } else if (seriesId === '10th-class' || seriesTitle.includes('10th Class')) {
          data = await fetch10thClassAndPregnantSeries();
          // Extract series info from first episode if available
          info = data[0]?.seriesInfo || {
            totalEpisodes: data.length,
          };
        } else if (seriesId === 'breakup-confession' || seriesTitle.includes('Breakup Confession')) {
          data = await fetchBreakupConfessionSeries();
          // Extract series info from first episode if available
          info = data[0]?.seriesInfo || {
            totalEpisodes: data.length,
            season: data[0]?.seriesInfo?.season || 1,
          };
        } else if (seriesId === 'accidental-model' || seriesTitle.includes('Accidental Model')) {
          data = await fetchAccidentalModelSeries();
          // Extract series info from first episode if available
          info = data[0]?.seriesInfo || {
            totalEpisodes: data.length,
            season: data[0]?.seriesInfo?.season || 1,
          };
        } else if (seriesId === 'local-celebrity' || seriesTitle.includes('Local Celebrity')) {
          data = await fetchLocalCelebritySeries();
          // Extract series info from first episode if available
          info = data[0]?.seriesInfo || {
            totalEpisodes: data.length,
            season: data[0]?.seriesInfo?.season || 1,
          };
        }
        
        // Try to extract series-level image from API response
        // Check if any episode has a valid image URL to use as series thumbnail
        if (data.length > 0) {
          const episodeWithImage = data.find(ep => {
            if (typeof ep.image === 'string' && ep.image.trim() !== '') {
              const img = ep.image.trim();
              return img.startsWith('http://') || img.startsWith('https://');
            }
            return false;
          });
          
          if (episodeWithImage && typeof episodeWithImage.image === 'string') {
            setSeriesImage(episodeWithImage.image.trim());
            console.log('Series image extracted from episodes:', episodeWithImage.image);
          }
        }

        setEpisodes(data);
        setSeriesInfo(info);
        
        // Extract series-level image (from first episode or series poster)
        // Also check for series-level images in API response
        if (data.length > 0) {
          const firstEpisode = data[0];
          
          // Try to get series image from first episode
          if (typeof firstEpisode.image === 'string' && firstEpisode.image.trim() !== '') {
            const img = firstEpisode.image.trim();
            if (img.startsWith('http://') || img.startsWith('https://')) {
              setSeriesImage(img);
              console.log('Series image set from first episode:', img);
            }
          }
          
          // Try to find any episode with a valid image URL to use as series thumbnail
          if (!seriesImage) {
            const episodeWithImage = data.find(ep => {
              if (typeof ep.image === 'string' && ep.image.trim() !== '') {
                const img = ep.image.trim();
                return img.startsWith('http://') || img.startsWith('https://');
              }
              return false;
            });
            
            if (episodeWithImage && typeof episodeWithImage.image === 'string') {
              setSeriesImage(episodeWithImage.image.trim());
              console.log('Series image set from episode with image:', episodeWithImage.image);
            }
          }
          
          setCurrentEpisode(data[0]);
          // Log first episode image for debugging
          console.log('First episode image:', data[0].image);
          console.log('First episode image type:', typeof data[0].image);
        }
      } catch (err: any) {
        console.error('Failed to load series:', err);
        setError(err?.message || 'Failed to load series');
      } finally {
        setLoading(false);
      }
    };

    loadSeries();
  }, [seriesTitle, seriesId]);

  // Check if series is favorited
  useEffect(() => {
    const checkFavorite = async () => {
      if (seriesId || seriesTitle) {
        const seriesItemId = seriesId || seriesTitle.toLowerCase().replace(/\s+/g, '-');
        const favorited = await isFavorite(seriesItemId);
        setIsFavorited(favorited);
      }
    };
    checkFavorite();
  }, [seriesId, seriesTitle]);


  const handleShare = async () => {
    try {
      const message = `Check out "${seriesTitle}" on Short Talez! ${seriesInfo?.totalEpisodes || episodes.length} episodes available.`;
      await Share.share({
        message: message,
        title: seriesTitle,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleVideoPress = (episode: ContentItem) => {
    // Video is already playing, just log
    console.log('Video pressed:', episode.title);
  };

  const handleActiveVideoChange = async (episode: ContentItem, index: number) => {
    setCurrentEpisode(episode);
    
    // Track watch history
    if (episode.videoUrl) {
      try {
        // Extract image URL - handle both string URLs and require() objects
        let imageUrl: string | undefined;
        
        console.log('Tracking watch history for episode:', episode.title);
        console.log('Episode image type:', typeof episode.image);
        console.log('Episode image value:', episode.image);
        
        // First, try to get image from the current episode
        if (typeof episode.image === 'string' && episode.image.trim() !== '') {
          const trimmedImage = episode.image.trim();
          // Check if it's a valid URL
          if (trimmedImage.startsWith('http://') || trimmedImage.startsWith('https://')) {
            imageUrl = trimmedImage;
            console.log('Using episode image URL:', imageUrl);
          } else {
            console.log('Episode image is not a valid URL:', trimmedImage);
          }
        }
        
        // If episode doesn't have valid image URL, try to get from other episodes in the series
        if (!imageUrl && episodes.length > 0) {
          // Look for first episode with a valid image URL
          const episodeWithImage = episodes.find(ep => {
            if (typeof ep.image === 'string' && ep.image.trim() !== '') {
              const img = ep.image.trim();
              return img.startsWith('http://') || img.startsWith('https://');
            }
            return false;
          });
          if (episodeWithImage) {
            imageUrl = (episodeWithImage.image as string).trim();
            console.log('Using image from another episode:', imageUrl);
          }
        }
        
        // Also try to get series-level image/thumbnail if available
        if (!imageUrl && seriesImage) {
          imageUrl = seriesImage;
          console.log('Using stored series image:', imageUrl);
        }
        
        // Fallback: try to get from first episode
        if (!imageUrl && episodes.length > 0) {
          const firstEpisode = episodes[0];
          if (firstEpisode && typeof firstEpisode.image === 'string') {
            const firstImg = firstEpisode.image.trim();
            if (firstImg.startsWith('http://') || firstImg.startsWith('https://')) {
              imageUrl = firstImg;
              console.log('Using series image from first episode:', imageUrl);
            }
          }
        }
        
        // If still no image, try to construct from video URL
        if (!imageUrl && episode.videoUrl) {
          const videoUrl = episode.videoUrl;
          // Try common thumbnail patterns
          const possibleUrls = [
            videoUrl.replace('.mp4', '_thumb.jpg'),
            videoUrl.replace('.mp4', '.jpg'),
            videoUrl.replace('/episode-', '/thumb-episode-').replace('.mp4', '.jpg'),
            videoUrl.replace('.mp4', '_thumbnail.jpg'),
            videoUrl.replace('.mp4', '_poster.jpg'),
          ];
          
          // Use first valid pattern (just set it, validation happens later)
          imageUrl = possibleUrls[0];
          console.log('Constructed image URL from video:', imageUrl);
        }
        
        // Final fallback - try static thumbnail, then placeholder
        if (!imageUrl || imageUrl === '') {
          // Try to get static thumbnail for the series
          const staticThumbnail = getSeriesThumbnail(seriesId, seriesTitle);
          if (staticThumbnail) {
            // For static thumbnails (require objects), we can't use them in watch history
            // So we'll use a placeholder instead
            console.log('Static thumbnail found but cannot use in watch history (require object)');
          }
          
          // Use placeholder with series title
          imageUrl = `https://via.placeholder.com/400x600/1a1a1a/FFFFFF?text=${encodeURIComponent(seriesTitle)}`;
          console.log('Using placeholder image:', imageUrl);
        }
        
        console.log('Final imageUrl for watch history:', imageUrl);
        
        await addToWatchHistory({
          contentId: episode.id,
          seriesId: seriesId,
          seriesTitle: seriesTitle,
          episodeTitle: episode.title,
          episodeDescription: episode.subtitle || `Episode ${index + 1} of ${seriesTitle}`,
          videoUrl: episode.videoUrl,
          imageUrl: imageUrl,
          watchedAt: Date.now(),
          progress: 0, // Will be updated as user watches
        });
        
        console.log('Watch history added successfully');
      } catch (error) {
        console.error('Error adding to watch history:', error);
      }
    }
  };

  const handleToggleFavorite = async () => {
    try {
      const seriesItem: ContentItem = {
        id: seriesId || seriesTitle.toLowerCase().replace(/\s+/g, '-'),
        title: seriesTitle,
        image: episodes[0]?.image || '',
        isOriginal: true,
        seriesId: seriesId,
        seriesInfo: seriesInfo || undefined,
      };

      if (isFavorited) {
        await removeFromFavorites(seriesItem.id);
        setIsFavorited(false);
      } else {
        await addToFavorites(seriesItem);
        setIsFavorited(true);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };


  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: statusBarHeight + 8 }]}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{seriesTitle}</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B9D" />
          <Text style={styles.loadingText}>Loading series...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: statusBarHeight + 8 }]}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{seriesTitle}</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Controls - Back Button */}
      <View style={[styles.topControls, { paddingTop: statusBarHeight + 8 }]}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Vertical Video Feed - Like Discover/TikTok */}
      {episodes.length > 0 ? (
        <VerticalVideoFeed
          videos={episodes}
          onVideoPress={handleVideoPress}
          onActiveVideoChange={handleActiveVideoChange}
          scrollToIndex={scrollToEpisodeIndex}
        />
      ) : (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B9D" />
          <Text style={styles.loadingText}>Loading episodes...</Text>
        </View>
      )}

      {/* Episode Description Overlay (Bottom Left) */}
      {currentEpisode && (
        <View style={styles.episodeInfoOverlay}>
          <Text style={styles.seriesLogo}>{seriesTitle}</Text>
          <View style={styles.ratingContainer}>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>U</Text>
            </View>
            <Text style={styles.episodeNumber}>
              {currentEpisode.title || `Episode ${currentEpisode.rank || 1}`}
            </Text>
          </View>
          <Text style={styles.episodeDescription} numberOfLines={3}>
            Watch {currentEpisode.title} of {seriesTitle}. A Short Talez Original series with {seriesInfo?.totalEpisodes || episodes.length} episodes.
          </Text>
        </View>
      )}

      {/* Right Side Action Buttons - Overlay on videos */}
      <View style={styles.rightActionButtons}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => setShowInfo(!showInfo)}
        >
          <View style={styles.actionIconContainer}>
            <Ionicons name="information-circle" size={24} color="#FFFFFF" />
          </View>
          <Text style={styles.actionLabel}>Info</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => setShowEpisodesList(true)}
        >
          <View style={styles.actionIconContainer}>
            <Ionicons name="list" size={24} color="#FFFFFF" />
          </View>
          <Text style={styles.actionLabel}>Episodes</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionButton}
          onPress={handleToggleFavorite}
        >
          <View style={styles.actionIconContainer}>
            <Ionicons 
              name={isFavorited ? "heart" : "heart-outline"} 
              size={24} 
              color={isFavorited ? "#FF6B9D" : "#FFFFFF"} 
            />
          </View>
          <Text style={styles.actionLabel}>Favorite</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
          <View style={styles.actionIconContainer}>
            <Ionicons name="share-outline" size={24} color="#FFFFFF" />
          </View>
          <Text style={styles.actionLabel}>Share</Text>
        </TouchableOpacity>
      </View>

      {/* Subscribe Banner */}
      <View style={styles.subscribeBanner}>
        <Ionicons name="diamond" size={20} color="#FFFFFF" />
        <Text style={styles.subscribeText}>Subscribe Now</Text>
      </View>

      {/* Episodes List Modal */}
      <Modal
        visible={showEpisodesList}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowEpisodesList(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Episodes</Text>
              <TouchableOpacity onPress={() => setShowEpisodesList(false)}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <View style={styles.episodesListContainer}>
              {episodes.map((episode, index) => (
                <TouchableOpacity
                  key={episode.id || `episode-${index}`}
                  style={[
                    styles.episodeListItem,
                    currentEpisode?.id === episode.id && styles.activeEpisode
                  ]}
                  onPress={() => {
                    setCurrentEpisode(episode);
                    setScrollToEpisodeIndex(index);
                    setShowEpisodesList(false);
                    // Reset scrollToEpisodeIndex after a delay to allow re-scrolling
                    setTimeout(() => {
                      setScrollToEpisodeIndex(undefined);
                    }, 500);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.episodeListItemNumber}>
                    {episode.rank || index + 1}
                  </Text>
                  <View style={styles.episodeListItemInfo}>
                    <Text style={styles.episodeListItemTitle}>{episode.title}</Text>
                    {episode.subtitle && (
                      <Text style={styles.episodeListItemSubtitle}>{episode.subtitle}</Text>
                    )}
                  </View>
                  {currentEpisode?.id === episode.id && (
                    <Ionicons name="checkmark-circle" size={20} color="#FF6B9D" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Info Modal */}
      <Modal
        visible={showInfo}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowInfo(false)}
      >
        <TouchableOpacity 
          style={styles.modalContainer}
          activeOpacity={1}
          onPress={() => setShowInfo(false)}
        >
          <View style={styles.infoModalContent}>
            <Text style={styles.infoModalTitle}>{seriesTitle}</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoText}>
                {seriesInfo?.totalEpisodes || episodes.length} Episodes
              </Text>
              {seriesInfo?.season && (
                <Text style={styles.infoText}>Season {seriesInfo.season}</Text>
              )}
            </View>
            <Text style={styles.infoDescription}>
              {seriesTitle} is a Short Talez Original series. Watch all episodes now.
            </Text>
            <TouchableOpacity onPress={() => setShowInfo(false)} style={styles.closeInfoButton}>
              <Text style={styles.closeInfoText}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  topControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
  },
  rightActionButtons: {
    position: 'absolute',
    right: 12,
    bottom: 100,
    alignItems: 'center',
    zIndex: 5,
  },
  actionButton: {
    alignItems: 'center',
    marginBottom: 20,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  actionLabel: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  subscribeBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFD700',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    zIndex: 10,
  },
  subscribeText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 8,
  },
  episodeInfoOverlay: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 80,
    zIndex: 5,
  },
  seriesLogo: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  ratingText: {
    color: '#000000',
    fontSize: 12,
    fontWeight: '700',
  },
  episodeNumber: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  episodeDescription: {
    color: '#FFFFFF',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1a1a1a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.7,
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  episodesListContainer: {
    padding: 16,
  },
  episodeListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#0a0a0a',
  },
  activeEpisode: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#FF6B9D',
  },
  episodeListItemNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF6B9D',
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 32,
    marginRight: 12,
  },
  episodeListItemInfo: {
    flex: 1,
  },
  episodeListItemTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  episodeListItemSubtitle: {
    color: '#888888',
    fontSize: 12,
  },
  infoModalContent: {
    backgroundColor: '#1a1a1a',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    maxWidth: width * 0.9,
  },
  infoModalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoText: {
    color: '#888888',
    fontSize: 14,
    marginRight: 16,
  },
  infoDescription: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  closeInfoButton: {
    backgroundColor: '#FF6B9D',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'flex-end',
  },
  closeInfoText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#000000',
  },
  errorText: {
    color: '#FF6B9D',
    fontSize: 16,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
});

export default SeriesDetailScreen;
