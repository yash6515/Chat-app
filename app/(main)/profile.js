/**
 * ============================================================
 * PROFILE SCREEN - User Profile with Dark Mode Toggle
 * ============================================================
 *
 * EXAM TOPICS COVERED:
 * - ScrollView usage
 * - Image Core Component
 * - Context API consumption
 * - AsyncStorage (reading saved preferences)
 * - Animated API (profile entrance animation)
 * - Logout functionality
 *
 * FEATURES:
 * - Display user info (name, email, join date)
 * - Online status
 * - Dark mode toggle
 * - Logout button
 * ============================================================
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import DrawerMenu from '../../src/components/DrawerMenu';
import { COLORS, FONTS, SPACING, RADIUS, DEFAULT_AVATAR } from '../../src/utils/constants';

export default function ProfileScreen() {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const { user, userProfile, logout, darkMode, toggleDarkMode } = useAuth();
  const router = useRouter();

  // Entrance animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  /**
   * Format the join date from Firestore Timestamp
   */
  const getJoinDate = () => {
    if (userProfile?.createdAt) {
      const date = userProfile.createdAt.toDate
        ? userProfile.createdAt.toDate()
        : new Date(userProfile.createdAt);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
    return 'Recently';
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, darkMode && styles.darkSafeArea]}
      edges={['top']}
    >
      {/* Header Bar */}
      <View style={[styles.appBar, darkMode && styles.darkAppBar]}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setDrawerVisible(true)}
        >
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.appTitle}>Profile</Text>
        <View style={styles.menuButton} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Profile Card */}
          <View style={[styles.profileCard, darkMode && styles.darkCard]}>
            {/* Avatar */}
            <View style={styles.avatarSection}>
              <Image
                source={{
                  uri: userProfile?.avatar ||
                    `${DEFAULT_AVATAR}${encodeURIComponent(user?.displayName || 'User')}`,
                }}
                style={styles.avatar}
              />
              <View style={styles.onlineBadge}>
                <View style={styles.greenDot} />
                <Text style={styles.onlineText}>Online</Text>
              </View>
            </View>

            {/* User Info */}
            <Text style={[styles.userName, darkMode && styles.darkText]}>
              {user?.displayName || 'User'}
            </Text>
            <Text style={[styles.userEmail, darkMode && styles.darkSubText]}>
              {user?.email || ''}
            </Text>
            <Text style={[styles.userStatus, darkMode && styles.darkSubText]}>
              {userProfile?.status || 'Hey there! I am using ChatApp'}
            </Text>
          </View>

          {/* Info Cards */}
          <View style={[styles.infoCard, darkMode && styles.darkCard]}>
            <Text style={[styles.infoLabel, darkMode && styles.darkSubText]}>
              📅 Joined
            </Text>
            <Text style={[styles.infoValue, darkMode && styles.darkText]}>
              {getJoinDate()}
            </Text>
          </View>

          <View style={[styles.infoCard, darkMode && styles.darkCard]}>
            <Text style={[styles.infoLabel, darkMode && styles.darkSubText]}>
              📧 Email
            </Text>
            <Text style={[styles.infoValue, darkMode && styles.darkText]}>
              {user?.email || 'Not set'}
            </Text>
          </View>

          <View style={[styles.infoCard, darkMode && styles.darkCard]}>
            <Text style={[styles.infoLabel, darkMode && styles.darkSubText]}>
              🆔 User ID
            </Text>
            <Text
              style={[styles.infoValue, styles.uidText, darkMode && styles.darkText]}
              numberOfLines={1}
            >
              {user?.uid || 'N/A'}
            </Text>
          </View>

          {/* Settings Section */}
          <Text style={[styles.sectionTitle, darkMode && styles.darkText]}>
            Settings
          </Text>

          {/* Dark Mode Toggle */}
          <TouchableOpacity
            style={[styles.settingItem, darkMode && styles.darkCard]}
            onPress={toggleDarkMode}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>
                {darkMode ? '☀️' : '🌙'}
              </Text>
              <Text style={[styles.settingText, darkMode && styles.darkText]}>
                {darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              </Text>
            </View>
            <View
              style={[
                styles.toggleTrack,
                darkMode && styles.toggleTrackActive,
              ]}
            >
              <View
                style={[
                  styles.toggleThumb,
                  darkMode && styles.toggleThumbActive,
                ]}
              />
            </View>
          </TouchableOpacity>

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Text style={styles.logoutText}>🚪 Logout</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>

      {/* Custom Drawer Menu */}
      <DrawerMenu
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  darkSafeArea: {
    backgroundColor: COLORS.darkBackground,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary,
  },
  darkAppBar: {
    backgroundColor: COLORS.primaryDark,
  },
  menuButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 24,
    color: COLORS.white,
  },
  appTitle: {
    fontSize: FONTS.xlarge,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
    paddingBottom: SPACING.xxxl * 2,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  darkCard: {
    backgroundColor: COLORS.darkCard,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.online,
    marginRight: SPACING.xs,
  },
  onlineText: {
    fontSize: FONTS.small,
    color: COLORS.online,
    fontWeight: '600',
  },
  userName: {
    fontSize: FONTS.xlarge,
    fontWeight: 'bold',
    color: COLORS.black,
    marginTop: SPACING.sm,
  },
  darkText: {
    color: COLORS.darkText,
  },
  userEmail: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
  darkSubText: {
    color: COLORS.mediumGray,
  },
  userStatus: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
    marginTop: SPACING.sm,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  infoLabel: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
  },
  infoValue: {
    fontSize: FONTS.medium,
    fontWeight: '600',
    color: COLORS.darkGray,
    flex: 1,
    textAlign: 'right',
    marginLeft: SPACING.md,
  },
  uidText: {
    fontSize: FONTS.small,
  },
  sectionTitle: {
    fontSize: FONTS.large,
    fontWeight: '700',
    color: COLORS.black,
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  settingItem: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    fontSize: 22,
    marginRight: SPACING.md,
  },
  settingText: {
    fontSize: FONTS.regular,
    color: COLORS.darkGray,
  },
  toggleTrack: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.mediumGray,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleTrackActive: {
    backgroundColor: COLORS.primary,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  logoutButton: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.xxl,
  },
  logoutText: {
    fontSize: FONTS.regular,
    fontWeight: '700',
    color: COLORS.white,
  },
});
