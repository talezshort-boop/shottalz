import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
  Modal,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import BottomNavigation from '../components/BottomNavigation';
import TermsAndConditionsScreen from './TermsAndConditionsScreen';
import HelpAndSupportScreen from './HelpAndSupportScreen';
import AboutUsScreen from './AboutUsScreen';
import SettingsScreen from './SettingsScreen';
import { User } from '../services/authService';

interface ProfileScreenProps {
  activeTab?: string;
  onTabPress?: (tab: string) => void;
  user?: User | null;
  onLogout?: () => void;
  onShowLogin?: () => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({
  activeTab = 'profile',
  onTabPress,
  user,
  onLogout,
  onShowLogin,
}) => {
  const [showAboutUs, setShowAboutUs] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: statusBarHeight + 16 }]}>
          <View style={styles.profileHeader}>
            {user?.photo ? (
              <Image source={{ uri: user.photo }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarContainer}>
                <Ionicons name="person" size={40} color="#FFFFFF" />
              </View>
            )}
            <Text style={styles.profileName}>{user?.name || 'User Profile'}</Text>
            <Text style={styles.profileEmail}>{user?.email || 'user@shorttalex.com'}</Text>
            {user?.authMethod === 'google' && (
              <View style={styles.authBadge}>
                <Ionicons name="logo-google" size={12} color="#FFFFFF" />
                <Text style={styles.authBadgeText}>Google</Text>
              </View>
            )}
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => setShowSettings(true)}
          >
            <Ionicons name="settings-outline" size={24} color="#FFFFFF" />
            <Text style={styles.menuText}>Settings</Text>
            <Ionicons name="chevron-forward" size={20} color="#888888" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => setShowAboutUs(true)}
          >
            <Ionicons name="information-circle-outline" size={24} color="#FFFFFF" />
            <Text style={styles.menuText}>About Us</Text>
            <Ionicons name="chevron-forward" size={20} color="#888888" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => setShowHelp(true)}
          >
            <Ionicons name="help-circle-outline" size={24} color="#FFFFFF" />
            <Text style={styles.menuText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={20} color="#888888" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.menuItem}
            onPress={() => setShowTerms(true)}
          >
            <Ionicons name="document-text-outline" size={24} color="#FFFFFF" />
            <Text style={styles.menuText}>Terms & Conditions</Text>
            <Ionicons name="chevron-forward" size={20} color="#888888" />
          </TouchableOpacity>
        </View>

        {/* Account Section */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Account</Text>
          {user ? (
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={onLogout}
            >
              <Ionicons name="log-out-outline" size={24} color="#FF6B9D" />
              <Text style={[styles.menuText, { color: '#FF6B9D' }]}>Sign Out</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={onShowLogin}
              >
                <Ionicons name="log-in-outline" size={24} color="#FF6B9D" />
                <Text style={[styles.menuText, { color: '#FF6B9D' }]}>Login</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.menuItem}
                onPress={onShowLogin}
              >
                <Ionicons name="person-add-outline" size={24} color="#FF6B9D" />
                <Text style={[styles.menuText, { color: '#FF6B9D' }]}>Sign Up</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>

      {/* About Us Modal */}
      <Modal
        visible={showAboutUs}
        animationType="slide"
        onRequestClose={() => setShowAboutUs(false)}
      >
        <AboutUsScreen onBack={() => setShowAboutUs(false)} />
      </Modal>

      {/* Terms & Conditions Modal */}
      <Modal
        visible={showTerms}
        animationType="slide"
        onRequestClose={() => setShowTerms(false)}
      >
        <TermsAndConditionsScreen onBack={() => setShowTerms(false)} />
      </Modal>

      {/* Help & Support Modal */}
      <Modal
        visible={showHelp}
        animationType="slide"
        onRequestClose={() => setShowHelp(false)}
      >
        <HelpAndSupportScreen onBack={() => setShowHelp(false)} />
      </Modal>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        animationType="slide"
        onRequestClose={() => setShowSettings(false)}
      >
        <SettingsScreen onBack={() => setShowSettings(false)} />
      </Modal>

      <View style={styles.bottomNavContainer}>
        <BottomNavigation activeTab={activeTab} onTabPress={onTabPress} />
      </View>
    </View>
  );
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
  header: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 16,
  },
  authBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  authBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  profileName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileEmail: {
    color: '#888888',
    fontSize: 14,
  },
  menuSection: {
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    color: '#888888',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  menuText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 16,
    flex: 1,
  },
  bottomNavContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
});

export default ProfileScreen;
