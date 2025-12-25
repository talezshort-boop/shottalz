import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface BottomNavigationProps {
  activeTab?: string;
  onTabPress?: (tab: string) => void;
}

interface TabConfig {
  id: string;
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
  activeIconName: keyof typeof Ionicons.glyphMap;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({ 
  activeTab = 'home',
  onTabPress 
}) => {
  const tabs: TabConfig[] = [
    { id: 'home', label: 'Home', iconName: 'home-outline', activeIconName: 'home' },
    { id: 'search', label: 'Search', iconName: 'search-outline', activeIconName: 'search' },
    { id: 'discover', label: 'Discover', iconName: 'compass-outline', activeIconName: 'compass' },
    { id: 'shelf', label: 'Shelf', iconName: 'heart-outline', activeIconName: 'heart' },
    { id: 'profile', label: 'Profile', iconName: 'person-outline', activeIconName: 'person' },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const iconName = isActive ? tab.activeIconName : tab.iconName;
        return (
          <TouchableOpacity
            key={tab.id}
            style={styles.tab}
            onPress={() => onTabPress?.(tab.id)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={iconName}
              size={24}
              color={isActive ? '#FFD700' : '#888888'}
              style={styles.icon}
            />
            <Text 
              style={[
                styles.label,
                isActive && styles.activeLabel
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingVertical: 8,
    paddingBottom: 20,
    borderTopWidth: 0.5,
    borderTopColor: '#333333',
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  icon: {
    marginBottom: 4,
  },
  label: {
    color: '#888888',
    fontSize: 11,
    fontWeight: '500',
  },
  activeLabel: {
    color: '#FFD700',
    fontWeight: '600',
  },
});

export default BottomNavigation;
