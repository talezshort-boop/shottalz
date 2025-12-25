import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface HelpAndSupportScreenProps {
  onBack: () => void;
}

const HelpAndSupportScreen: React.FC<HelpAndSupportScreenProps> = ({ onBack }) => {
  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

  const handlePhoneCall = () => {
    Linking.openURL('tel:8500779767');
  };

  const handleEmail = () => {
    Linking.openURL('mailto:info@talltalez.in');
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: statusBarHeight + 8 }]}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Need Help?</Text>
          <Text style={styles.subtitle}>
            We're here to assist you. Get in touch with our support team.
          </Text>

          <View style={styles.contactSection}>
            <Text style={styles.sectionTitle}>Contact Support</Text>
            
            <TouchableOpacity 
              style={styles.contactCard}
              onPress={handlePhoneCall}
            >
              <View style={styles.contactIconContainer}>
                <Ionicons name="call" size={24} color="#FF6B9D" />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Phone</Text>
                <Text style={styles.contactValue}>85 00 77 97 67</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#888888" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.contactCard}
              onPress={handleEmail}
            >
              <View style={styles.contactIconContainer}>
                <Ionicons name="mail" size={24} color="#FF6B9D" />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Email</Text>
                <Text style={styles.contactValue}>info@talltalez.in</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#888888" />
            </TouchableOpacity>
          </View>

          <View style={styles.faqSection}>
            <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
            
            <View style={styles.faqItem}>
              <Text style={styles.faqQuestion}>How do I subscribe to a series?</Text>
              <Text style={styles.faqAnswer}>
                You can subscribe to access all content by selecting a streaming plan from the app. Plans are available on a monthly or yearly basis.
              </Text>
            </View>

            <View style={styles.faqItem}>
              <Text style={styles.faqQuestion}>Can I watch on multiple devices?</Text>
              <Text style={styles.faqAnswer}>
                Yes, you can stream content on up to 2 devices simultaneously per account.
              </Text>
            </View>

            <View style={styles.faqItem}>
              <Text style={styles.faqQuestion}>How do I cancel my subscription?</Text>
              <Text style={styles.faqAnswer}>
                You can cancel your subscription anytime through your account settings. Your access will continue until the end of your current billing period.
              </Text>
            </View>

            <View style={styles.faqItem}>
              <Text style={styles.faqQuestion}>What payment methods are accepted?</Text>
              <Text style={styles.faqAnswer}>
                We accept various payment methods including credit cards, debit cards, UPI, net banking, and other options available through our payment partners.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    color: '#888888',
    fontSize: 16,
    marginBottom: 32,
    lineHeight: 24,
  },
  contactSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  contactIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 107, 157, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    color: '#888888',
    fontSize: 12,
    marginBottom: 4,
  },
  contactValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  faqSection: {
    marginTop: 8,
  },
  faqItem: {
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  faqQuestion: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  faqAnswer: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 20,
  },
});

export default HelpAndSupportScreen;
