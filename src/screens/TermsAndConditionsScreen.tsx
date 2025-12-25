import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TermsAndConditionsScreenProps {
  onBack: () => void;
}

const TermsAndConditionsScreen: React.FC<TermsAndConditionsScreenProps> = ({ onBack }) => {
  const statusBarHeight = Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: statusBarHeight + 8 }]}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Terms of Use</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>A) INTRODUCTION</Text>
          <Text style={styles.text}>
            Welcome to the mobile application 'Short Talez', an on-demand digital audio-video streaming service/platform (the "App") owned, operated, managed, and distributed by Tall Talez Private Limited, a company incorporated under the laws of India, having its registered office at Srikruthi White House, 1st Floor, Plot no: 59, Kavuri Hills Phase 2 Rd, Amar Co-Operative Society, Jubilee Hills, Hyderabad, Telangana, 500033 (hereinafter referred to as "Company", "we", "us", or "our", which shall include its successors and permitted assigns), in accordance with and subject to these terms of usage ("Terms", "Terms of Use").
          </Text>
          <Text style={styles.text}>
            We offer this App including all information, tools and services available from this mobile application to You, the user ("User" or "You" "Your") conditioned upon Your acceptance of all terms, conditions, policies and notices stated here (which shall be amended from time to time) within the Territory. For the purposes of the Terms, "Territory" shall mean worldwide including India.
          </Text>
          <Text style={styles.text}>
            We offer this App including all information, tools and services available from this mobile application to You, the user ("User" or "You" "Your") conditioned upon Your acceptance of all terms, conditions, policies and notices stated here (which shall be amended from time to time) within the Territory. For the purposes of the Terms, "Territory" shall mean worldwide including India.
          </Text>
          <Text style={styles.text}>
            This document is a legally binding document entered into between the Company and the User and You agree to access the Content (defined below) as per these Terms. These Terms are an electronic record and governed by and in accordance with the provisions of the Information Technology Act, 2000, the Information Technology (Amendment) Act, 2008, and the rules framed thereunder as applicable including the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 ("IT Act"), and amended from time to time.
          </Text>
          <Text style={styles.text}>
            For the purpose of these Terms, "Content" refers to any and all audio-visual content including videos, sound recordings, musical compositions, graphics, photographs, texts (including comments and scripts), branding (including trade names, trademarks, service marks or logos), software, metrics and other materials made available through the App, whether owned by the Company or licensed from third parties, including without limitation, short series, clips, trailers, promotional videos, or similar content.
          </Text>
          <Text style={styles.text}>
            By downloading, installing, registering on, accessing, or using the App in any manner, You expressly acknowledge that You have read, understood, and agreed to be bound by these Terms of Use, our Privacy Policy, and any additional guidelines, rules, terms, or disclaimers posted on the App or otherwise notified to You from time to time, all of which are incorporated herein by reference (collectively, the "Agreement").
          </Text>
          <Text style={styles.text}>
            If you do not agree with these Terms or our privacy policy, You must stop using the App. Continued use means You accept the Terms, including any changes we may make. Unauthorized use may lead to suspension, termination, or legal action.
          </Text>

          <Text style={styles.sectionTitle}>B) ELIGIBILITY, FREE CONTENT & REGISTRATION</Text>
          <Text style={styles.subsectionTitle}>Eligibility to Use the App</Text>
          <Text style={styles.text}>
            The services offered by the App are intended for individuals who have reached the age of majority in the Territory ("Age of Majority"). In all circumstances, only individuals who are of the Age of Majority may create an Account on the App, and such individuals will remain fully responsible for the use and management of that Account. By accessing the App, you represent and warrant that You have reached the legal Age of Majority as per Applicable Laws.
          </Text>
          <Text style={styles.subsectionTitle}>Registration and Account creation</Text>
          <Text style={styles.text}>
            Creation of account: In order to access or view, any Content that is not classified as Free Content, You are required to mandatorily create an Account on the App. You understand and agree to provide accurate and verifiable details, specifically Your mobile number, for the purpose of creating and maintaining Your account on the App and for conducting any Know-Your-Customer (KYC) process, as applicable. You confirm that the information provided is true and accurate in all respects. Your registration shall be verified via a one-time password (OTP) sent to Your mobile number, upon which a valid "Account" shall be created and a unique user profile shall be tied to Your registered mobile number and login credentials.
          </Text>

          <Text style={styles.sectionTitle}>C) ACCESS OF CONTENT AND USER'S DISCRETION</Text>
          <Text style={styles.text}>
            Users may stream content on up to two (2) devices simultaneously per Account. Any attempt to exceed this limit through credential sharing, unauthorized access, or use of automated tools may result in suspension or termination of the Account.
          </Text>
          <Text style={styles.text}>
            You understand that the App may include Content with explicit language, sexual material, violence, or mature themes, some of which may not be labelled or may appear in search results unintentionally. Such Content may not be suitable for all Users, and You agree to use the App at Your own risk. The App and its affiliates are not liable for any Content You may find offensive. User discretion is advised.
          </Text>

          <Text style={styles.sectionTitle}>E) ACCESS PLANS AND PAYMENTS</Text>
          <Text style={styles.text}>
            Content (excluding Free Content) shall be made available/ accessible to You via Streaming Plans. Users may access Content on the App by subscribing to a plan made available by the Company (each, a "Streaming Plan") and paying the applicable fee as displayed at the time of purchase (the "Streaming Fee").
          </Text>
          <Text style={styles.text}>
            Each Streaming Plan shall provide access to all Content for a defined duration (the "Viewing Period"), which may be monthly, yearly, or as otherwise specified on the App for the respective Streaming Plan. The Streaming Fee for a Streaming Plan, once paid, shall remain fixed for the applicable Viewing Period.
          </Text>

          <Text style={styles.sectionTitle}>F) PAYMENT</Text>
          <Text style={styles.text}>
            Content on the App shall become available to You once the applicable Fee has been successfully received. Please note that payment processing may take additional time depending on the Payment Method, and certain providers of Payment Methods may also levy transaction charges.
          </Text>
          <Text style={styles.text}>
            All Fees are inclusive of applicable taxes. Upon confirmation of payment of Fee, an electronic invoice shall be issued to You.
          </Text>
          <Text style={styles.text}>
            All Fees are strictly non-refundable, including in cases of partial usage or cancellation of a plan. Once activated, plans shall remain in effect for their full term and cannot be altered during such period.
          </Text>

          <Text style={styles.sectionTitle}>G) REFUNDS & CANCELLATION</Text>
          <Text style={styles.text}>
            Refunds of Fee, as applicable, are processed only and specifically in the event of failure to access Content despite successful payment due to a direct issue with the App. Refund requests must be sent to info@talltalez.in or via the 'help' section in the App within seventy-two (72) hours of the issue and shall be dealt with by the Company as per the Terms and its policies.
          </Text>
          <Text style={styles.text}>
            The Fee paid by You shall be non-refundable under any circumstances and App shall not be liable to refund any Fee paid by You to the App for any reason including but not limited to partially utilised Streaming Plan during the Viewing Period, cancellation of the Streaming Plan, etc.
          </Text>

          <Text style={styles.sectionTitle}>H) RESTRICTIONS ON USE OF CONTENT</Text>
          <Text style={styles.text}>
            By using the App, You agree to not, directly or indirectly:
          </Text>
          <Text style={styles.bulletPoint}>• Exploit Content – Reproduce, download, modify, publish, transmit, distribute, display, perform, broadcast, license, create derivative works from, sell, or otherwise exploit any part of the Content</Text>
          <Text style={styles.bulletPoint}>• Bypass Protections – Circumvent, disable, tamper with, or otherwise interfere with any digital rights management, geo-blocking, access control, or other security features of the App</Text>
          <Text style={styles.bulletPoint}>• Unauthorized Access & Use – Access the App or Content through unauthorized means; use VPNs, proxy servers, bots, crawlers, scrapers, or similar tools</Text>
          <Text style={styles.bulletPoint}>• Account Misuse – Creating multiple Accounts for the purpose of exploiting trial offers or promotional features is strictly prohibited</Text>
          <Text style={styles.bulletPoint}>• Public Use – Broadcast, exhibit, or communicate the App or its Content in public or commercial spaces</Text>

          <Text style={styles.sectionTitle}>I) CONTENT & OWNERSHIP</Text>
          <Text style={styles.text}>
            All rights, title, interest in the App and the Content available on the App, including but not limited to all its constituents, short series, video clips, layout, images App is owned by or licensed to the App and/ or Company and is protected by Applicable Laws Indian and international intellectual property laws.
          </Text>
          <Text style={styles.text}>
            Subject to payment of Fee, as applicable, Users are granted a limited, non-exclusive, non-transferable, non-sublicensable, revocable license to access and view the Content made available on the App during the Viewing Period, as applicable, solely for personal, non-commercial entertainment purposes through the App only in accordance with these Terms of Use.
          </Text>

          <Text style={styles.sectionTitle}>J) SUPPORT & GRIEVANCE REDRESSAL</Text>
          <Text style={styles.text}>
            If You have any complaints regarding the App, Your access to the App, please contact the App at info@talltalez.in or call 85 00 77 97 67.
          </Text>
          <Text style={styles.text}>
            For any Content related concerns, complaints, issues or grievances, please reach out to us at info@talltalez.in.
          </Text>
          <Text style={styles.text}>
            Timeline for Grievance Redressal: The Grievance Officer shall (i) Acknowledge the receipt of the complaint within 24 hours, and (ii) dispose of the complaint within 15 days from the date of its receipt.
          </Text>

          <Text style={styles.sectionTitle}>L) DISCLAIMERS</Text>
          <Text style={styles.text}>
            The Company does not warrant that the App and its services will be uninterrupted, secure, or free of errors, defects, bugs, viruses, or other harmful components. You acknowledge that your access to and use of the App is at Your own discretion and risk.
          </Text>

          <Text style={styles.sectionTitle}>M) NOTICE</Text>
          <Text style={styles.text}>
            For any notices to the Company, the communication must be sent to:
          </Text>
          <Text style={styles.text}>
            Tall Talez Private Limited{'\n'}
            Srikruthi White House,{'\n'}
            1st Floor, Plot no: 59,{'\n'}
            Kavuri Hills Phase 2 Rd,{'\n'}
            Amar Co-Operative Society,{'\n'}
            Jubilee Hills, Hyderabad,{'\n'}
            Telangana, 500033{'\n'}
            Email: info@talltalez.in{'\n'}
            Phone: 85 00 77 97 67
          </Text>

          <Text style={styles.sectionTitle}>P) MISCELLANEOUS</Text>
          <Text style={styles.text}>
            These Terms shall be governed by and construed in accordance with the laws of India and the courts at Hyderabad, Telangana, shall have exclusive jurisdiction over all matters arising out of or in connection with these Terms.
          </Text>
          <Text style={styles.text}>
            We may update or change these Terms of Use at any time. The revised Terms will take effect as soon as they are posted on the App or shared through our official channels. By continuing to use the App after changes are posted, You agree to the updated Terms.
          </Text>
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
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 12,
  },
  subsectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  text: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 12,
  },
  bulletPoint: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 8,
    marginLeft: 8,
  },
});

export default TermsAndConditionsScreen;
