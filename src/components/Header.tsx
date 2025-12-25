import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HeaderProps {
  onSubscribe?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSubscribe }) => {
  // Calculate proper padding to ensure header is visible below status bar
  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 0;
  const paddingTop = Platform.OS === 'ios' ? 12 : statusBarHeight + 8;

  try {
    return (
      <View style={[styles.header, { paddingTop }]}>
        <Image 
          source={require('../../ShorttalezLogo.png')} 
          style={styles.logo}
          resizeMode="contain"
          onError={(error) => {
            console.log('Logo load error:', error);
          }}
        />
        <TouchableOpacity 
          style={styles.subscribeButton}
          onPress={onSubscribe}
          activeOpacity={0.8}
        >
          <Ionicons name="diamond" size={16} color="#000000" style={styles.crownIcon} />
          <Text style={styles.subscribeButtonText}>Subscribe</Text>
        </TouchableOpacity>
      </View>
    );
  } catch (error) {
    console.error('Header Error:', error);
    return (
      <View style={[styles.header, { paddingTop }]}>
        <Text style={styles.logoText}>SHORT TALEZ</Text>
        <TouchableOpacity 
          style={styles.subscribeButton}
          onPress={onSubscribe}
          activeOpacity={0.8}
        >
          <Ionicons name="diamond" size={16} color="#000000" style={styles.crownIcon} />
          <Text style={styles.subscribeButtonText}>Subscribe</Text>
        </TouchableOpacity>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#0d1b2a',
  },
  logo: {
    width: 120,
    height: 40,
  },
  subscribeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD700',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  crownIcon: {
    marginRight: 6,
  },
  subscribeButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '700',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default Header;

