/**
 * ============================================================
 * USER CARD COMPONENT
 * ============================================================
 *
 * EXAM TOPIC: Reusable Functional Components + Image + TouchableOpacity
 *
 * Displays a user's avatar, name, status, and online indicator.
 * Used in the Home Screen's user list (FlatList).
 *
 * React.memo is used for performance optimization in FlatList.
 * ============================================================
 */

import React from 'react';
import {
  View,
  Text,
  Image,          // EXAM: Core Component for displaying images
  TouchableOpacity, // EXAM: Core Component for pressable elements
  StyleSheet,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, DEFAULT_AVATAR } from '../utils/constants';

/**
 * UserCard Component
 *
 * @param {object} props
 * @param {object} props.user - User data (name, email, online, avatar)
 * @param {function} props.onPress - Callback when card is pressed
 * @param {boolean} props.darkMode - Current theme mode
 *
 * EXAM NOTE on TouchableOpacity:
 * TouchableOpacity reduces the opacity of the wrapped view when pressed,
 * giving visual feedback to the user. The activeOpacity prop controls
 * how transparent it becomes (0 = fully transparent, 1 = no change).
 *
 * Alternative touchable components:
 * - TouchableHighlight: Shows an underlay color when pressed
 * - TouchableWithoutFeedback: No visual feedback (not recommended)
 * - Pressable: Newer API with more customization options
 */
const UserCard = React.memo(({ user, onPress, darkMode }) => {
  return (
    <TouchableOpacity
      style={[styles.container, darkMode && styles.darkContainer]}
      onPress={onPress}
      activeOpacity={0.7} // 70% opacity when pressed
    >
      {/* User Avatar with Online Status Indicator */}
      <View style={styles.avatarContainer}>
        {/**
         * EXAM TOPIC: Image Component
         *
         * The Image component displays images from:
         * - Remote URL: source={{ uri: 'https://...' }}
         * - Local file: source={require('./image.png')}
         *
         * The URI-based source requires width and height in styles
         * because React Native can't determine dimensions beforehand.
         */}
        <Image
          source={{ uri: user.avatar || `${DEFAULT_AVATAR}${encodeURIComponent(user.name)}` }}
          style={styles.avatar}
        />

        {/* Online/Offline Status Dot */}
        <View
          style={[
            styles.statusDot,
            { backgroundColor: user.online ? COLORS.online : COLORS.gray },
          ]}
        />
      </View>

      {/* User Info */}
      <View style={styles.infoContainer}>
        <Text style={[styles.name, darkMode && styles.darkText]} numberOfLines={1}>
          {user.name}
        </Text>
        <Text style={[styles.status, darkMode && styles.darkSubText]} numberOfLines={1}>
          {user.online ? 'Online' : (user.status || 'Hey there! I am using ChatApp')}
        </Text>
      </View>

      {/* Online Status Text */}
      {user.online && (
        <View style={styles.onlineBadge}>
          <Text style={styles.onlineText}>Active</Text>
        </View>
      )}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', // Horizontal layout
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.lg,
    marginVertical: SPACING.xs,
    borderRadius: RADIUS.md,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    // Shadow for Android
    elevation: 2,
  },
  darkContainer: {
    backgroundColor: COLORS.darkCard,
  },
  avatarContainer: {
    position: 'relative', // Needed for absolute positioning of status dot
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26, // Half of width/height = perfect circle
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  infoContainer: {
    flex: 1, // Take remaining space
    marginLeft: SPACING.md,
  },
  name: {
    fontSize: FONTS.regular,
    fontWeight: '600',
    color: COLORS.black,
  },
  darkText: {
    color: COLORS.darkText,
  },
  status: {
    fontSize: FONTS.small,
    color: COLORS.gray,
    marginTop: 2,
  },
  darkSubText: {
    color: COLORS.mediumGray,
  },
  onlineBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  onlineText: {
    fontSize: FONTS.tiny,
    color: COLORS.online,
    fontWeight: '600',
  },
});

export default UserCard;
