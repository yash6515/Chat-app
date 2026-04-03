/**
 * ============================================================
 * CUSTOM DRAWER MENU COMPONENT (Pure JS - No Native Modules)
 * ============================================================
 *
 * EXAM TOPIC: Drawer Navigation + Animated API + Modal Pattern
 *
 * This is a custom drawer menu implemented entirely in JavaScript
 * using React Native's Animated API. It slides in from the left
 * and provides navigation options + user profile display.
 *
 * WHY CUSTOM? The native drawer from @react-navigation/drawer
 * requires native modules (react-native-reanimated worklets)
 * which may not work in Expo Go. This pure-JS approach works
 * everywhere and demonstrates the Animated API.
 *
 * VIVA QUESTION: "What is Drawer Navigation?"
 * ANSWER: A drawer is a side panel that slides in from the edge
 *         of the screen. It contains navigation links and is a
 *         common mobile UI pattern for app-level navigation.
 * ============================================================
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, SPACING, RADIUS, DEFAULT_AVATAR } from '../utils/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = 280;

/**
 * DrawerMenu Component
 *
 * @param {boolean} visible - Whether the drawer is open
 * @param {function} onClose - Callback to close the drawer
 */
const DrawerMenu = ({ visible, onClose }) => {
  const { user, userProfile, logout, darkMode, toggleDarkMode } = useAuth();
  const router = useRouter();

  // Animated value for slide-in effect
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  /**
   * Animate drawer open/close when visibility changes
   *
   * EXAM NOTE: Animated.parallel runs both animations simultaneously:
   * 1. slideAnim: Moves the drawer panel from left
   * 2. overlayAnim: Fades the dark overlay background
   */
  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -DRAWER_WIDTH,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleNavigate = (route) => {
    onClose();
    setTimeout(() => {
      router.push(route);
    }, 250);
  };

  const handleLogout = async () => {
    onClose();
    try {
      await logout();
      router.replace('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!visible) return null;

  return (
    <View style={styles.fullScreen}>
      {/* Dark overlay behind the drawer — tap to close */}
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View
          style={[
            styles.overlay,
            { opacity: overlayAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 0.5],
              }),
            },
          ]}
        />
      </TouchableWithoutFeedback>

      {/* Drawer Panel */}
      <Animated.View
        style={[
          styles.drawerContainer,
          darkMode && styles.darkDrawer,
          { transform: [{ translateX: slideAnim }] },
        ]}
      >
        {/* User Profile Section */}
        <View style={[styles.profileSection, darkMode && styles.darkProfileSection]}>
          <Image
            source={{
              uri: userProfile?.avatar ||
                `${DEFAULT_AVATAR}${encodeURIComponent(user?.displayName || 'User')}`,
            }}
            style={styles.profileImage}
          />
          <Text style={styles.profileName}>
            {user?.displayName || 'User'}
          </Text>
          <Text style={styles.profileEmail}>
            {user?.email || ''}
          </Text>
          <View style={styles.onlineIndicator}>
            <View style={styles.greenDot} />
            <Text style={styles.onlineText}>Online</Text>
          </View>
        </View>

        {/* Navigation Items */}
        <View style={styles.menuSection}>
          <TouchableOpacity
            style={[styles.menuItem, darkMode && styles.darkMenuItem]}
            onPress={() => handleNavigate('/(main)/home')}
          >
            <Text style={styles.menuIcon}>🏠</Text>
            <Text style={[styles.menuText, darkMode && styles.darkMenuText]}>
              Home
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuItem, darkMode && styles.darkMenuItem]}
            onPress={() => handleNavigate('/(main)/profile')}
          >
            <Text style={styles.menuIcon}>👤</Text>
            <Text style={[styles.menuText, darkMode && styles.darkMenuText]}>
              Profile
            </Text>
          </TouchableOpacity>

          {/* Dark Mode Toggle */}
          <TouchableOpacity
            style={[styles.menuItem, darkMode && styles.darkMenuItem]}
            onPress={toggleDarkMode}
          >
            <Text style={styles.menuIcon}>{darkMode ? '☀️' : '🌙'}</Text>
            <Text style={[styles.menuText, darkMode && styles.darkMenuText]}>
              {darkMode ? 'Light Mode' : 'Dark Mode'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
  },
  drawerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 20,
  },
  darkDrawer: {
    backgroundColor: COLORS.darkBackground,
  },
  profileSection: {
    backgroundColor: COLORS.primary,
    paddingTop: 50,
    paddingBottom: SPACING.xl,
    paddingHorizontal: SPACING.xl,
  },
  darkProfileSection: {
    backgroundColor: COLORS.primaryDark,
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
    marginBottom: SPACING.md,
  },
  profileName: {
    fontSize: FONTS.large,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  profileEmail: {
    fontSize: FONTS.small,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  onlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: SPACING.xs,
  },
  onlineText: {
    fontSize: FONTS.small,
    color: 'rgba(255,255,255,0.9)',
  },
  menuSection: {
    flex: 1,
    paddingTop: SPACING.xl,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xl,
    marginHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xs,
  },
  darkMenuItem: {},
  menuIcon: {
    fontSize: 22,
    marginRight: SPACING.md,
  },
  menuText: {
    fontSize: FONTS.regular,
    fontWeight: '500',
    color: COLORS.darkGray,
  },
  darkMenuText: {
    color: COLORS.darkText,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xxl,
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.xxxl,
    borderTopWidth: 1,
    borderTopColor: COLORS.mediumGray,
  },
  logoutIcon: {
    fontSize: 22,
    marginRight: SPACING.md,
  },
  logoutText: {
    fontSize: FONTS.regular,
    fontWeight: '500',
    color: COLORS.accent,
  },
});

export default DrawerMenu;
