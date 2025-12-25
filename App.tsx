import 'react-native-gesture-handler';
import React, { useState, useEffect, ErrorInfo } from 'react';
import { SafeAreaView, StyleSheet, Platform, StatusBar as RNStatusBar, View, Text, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import HomeScreen from './src/screens/HomeScreen';
import SearchScreen from './src/screens/SearchScreen';
import DiscoverScreen from './src/screens/DiscoverScreen';
import SeriesDetailScreen from './src/screens/SeriesDetailScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ShelfScreen from './src/screens/ShelfScreen';
import LoginScreen from './src/screens/LoginScreen';
import { ContentItem } from './src/types';
import { getUser, logout, User } from './src/services/authService';

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }}>
          <Text style={{ color: '#FF6B9D', fontSize: 18, marginBottom: 10 }}>Something went wrong</Text>
          <Text style={{ color: '#FFF', fontSize: 14 }}>{this.state.error?.message || 'Unknown error'}</Text>
        </View>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedSeries, setSelectedSeries] = useState<string | undefined>(undefined);
  const [showSeriesDetail, setShowSeriesDetail] = useState(false);
  const [selectedSeriesTitle, setSelectedSeriesTitle] = useState<string>('');
  const [selectedSeriesId, setSelectedSeriesId] = useState<string | undefined>(undefined);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const currentUser = await getUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Error checking auth:', error);
    } finally {
      setIsLoading(false);
    }
  };


  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);
    // Reset selected series when switching tabs
    if (tab !== 'discover') {
      setSelectedSeries(undefined);
    }
    // Close series detail when switching tabs
    setShowSeriesDetail(false);
  };

  const handleContentPress = (item: ContentItem) => {
    console.log('Content pressed:', item.title);
    
    // Check if it's a series title (not an episode)
    if (item.title === '24 Hours Romance' || 
        (item.title.includes('24 Hours Romance') && !item.title.includes('Episode'))) {
      setSelectedSeriesTitle('24 Hours Romance');
      setSelectedSeriesId('24-hours-romance');
      setShowSeriesDetail(true);
    } else if (item.title === '10th Class and Pregnant' || 
               (item.title.includes('10th Class') && !item.title.includes('Episode'))) {
      setSelectedSeriesTitle('10th Class and Pregnant');
      setSelectedSeriesId('10th-class');
      setShowSeriesDetail(true);
    } else if (item.title === 'Breakup Confession' || 
               item.title === 'Break Up Confession' ||
               (item.title.includes('Breakup Confession') && !item.title.includes('Episode')) ||
               (item.title.includes('Break Up Confession') && !item.title.includes('Episode'))) {
      setSelectedSeriesTitle('Breakup Confession');
      setSelectedSeriesId('breakup-confession');
      setShowSeriesDetail(true);
    } else if (item.title === 'Accidental Model' || 
               (item.title.includes('Accidental Model') && !item.title.includes('Episode'))) {
      setSelectedSeriesTitle('Accidental Model');
      setSelectedSeriesId('accidental-model');
      setShowSeriesDetail(true);
    } else if (item.title === 'Local Celebrity' || 
               (item.title.includes('Local Celebrity') && !item.title.includes('Episode'))) {
      setSelectedSeriesTitle('Local Celebrity');
      setSelectedSeriesId('local-celebrity');
      setShowSeriesDetail(true);
    } else if (item.videoUrl) {
      // If it's an episode, navigate to discover to play it
      if (item.seriesId === '24-hours-romance') {
        setSelectedSeries('24-hours-romance');
        setActiveTab('discover');
      } else if (item.seriesId === '10th-class') {
        setSelectedSeries('10th-class');
        setActiveTab('discover');
      } else if (item.seriesId === 'breakup-confession') {
        setSelectedSeries('breakup-confession');
        setActiveTab('discover');
      } else if (item.seriesId === 'accidental-model') {
        setSelectedSeries('accidental-model');
        setActiveTab('discover');
      } else if (item.seriesId === 'local-celebrity') {
        setSelectedSeries('local-celebrity');
        setActiveTab('discover');
      }
    }
  };

  const handleEpisodePress = (episode: ContentItem) => {
    // Don't navigate - episode plays in the series detail screen itself
    // This function is kept for compatibility but doesn't navigate
    console.log('Episode pressed:', episode.title);
  };

  const handleBack = () => {
    setShowSeriesDetail(false);
  };

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginRequiredFor, setLoginRequiredFor] = useState<string | null>(null);

  // Check if login is required when tab changes to shelf
  useEffect(() => {
    if (activeTab === 'shelf' && !user && !isLoading) {
      setLoginRequiredFor('favorites');
      setShowLoginModal(true);
    }
  }, [activeTab, user, isLoading]);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setShowLoginModal(false);
    setLoginRequiredFor(null);
  };

  const handleSkipLogin = () => {
    setShowLoginModal(false);
    setLoginRequiredFor(null);
    // Navigate away from shelf tab if user skips login
    if (activeTab === 'shelf') {
      setActiveTab('home');
    }
  };

  const renderScreen = () => {
    // Show loading screen
    if (isLoading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      );
    }

    // Show series detail screen if active
    if (showSeriesDetail) {
      return (
        <SeriesDetailScreen
          seriesTitle={selectedSeriesTitle}
          seriesId={selectedSeriesId}
          onBack={handleBack}
          onEpisodePress={handleEpisodePress}
          initialEpisode={undefined} // Will load first episode by default
        />
      );
    }

    switch (activeTab) {
      case 'search':
        return (
          <SearchScreen
            activeTab={activeTab}
            onTabPress={handleTabPress}
            onContentPress={handleContentPress}
          />
        );
      case 'discover':
        return (
          <DiscoverScreen
            activeTab={activeTab}
            onTabPress={handleTabPress}
            onContentPress={handleContentPress}
            selectedSeries={selectedSeries}
          />
        );
      case 'shelf':
        // Only show shelf screen if user is logged in
        if (!user) {
          return null;
        }
        return (
          <ShelfScreen
            activeTab={activeTab}
            onTabPress={handleTabPress}
            onContentPress={handleContentPress}
          />
        );
      case 'profile':
        return (
          <ProfileScreen
            activeTab={activeTab}
            onTabPress={handleTabPress}
            user={user}
            onLogout={handleLogout}
            onShowLogin={() => setShowLoginModal(true)}
          />
        );
      case 'home':
      default:
        return (
          <HomeScreen
            activeTab={activeTab}
            onTabPress={handleTabPress}
            onContentPress={handleContentPress}
          />
        );
    }
  };

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        {Platform.OS === 'android' && (
          <RNStatusBar
            barStyle="light-content"
            backgroundColor="#0d1b2a"
          />
        )}
        {renderScreen()}
        <Modal
          visible={showLoginModal}
          animationType="slide"
          transparent={false}
          onRequestClose={handleSkipLogin}
        >
          <LoginScreen
            onLoginSuccess={handleLoginSuccess}
            onSkip={handleSkipLogin}
          />
        </Modal>
      </SafeAreaView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
});
