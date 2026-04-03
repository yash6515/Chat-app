/**
 * ============================================================
 * CHAT BUBBLE COMPONENT
 * ============================================================
 *
 * EXAM TOPIC: Functional Components + Animations + React.memo
 *
 * This component renders a single message bubble in the chat.
 * It distinguishes between sent (right, blue) and received (left, gray)
 * messages using conditional styling.
 *
 * OPTIMIZATION: Wrapped with React.memo to prevent unnecessary re-renders.
 * ============================================================
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated, // EXAM TOPIC: Animated API
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/constants';

/**
 * ChatBubble Component
 *
 * @param {object} props
 * @param {object} props.message - The message object
 * @param {boolean} props.isOwnMessage - Whether current user sent this
 * @param {boolean} props.darkMode - Current theme mode
 *
 * EXAM TOPIC: React.memo - Performance Optimization
 *
 * React.memo is a Higher-Order Component (HOC) that memoizes a component.
 * It performs a shallow comparison of props:
 * - If props haven't changed → skip re-render (reuse previous output)
 * - If props changed → re-render with new props
 *
 * This is crucial in chat apps where the FlatList has hundreds of
 * messages — we don't want to re-render ALL bubbles when a new
 * message arrives. Only the new bubble should render.
 *
 * ANALOGY: React.memo is like a cache for components. It saves the
 * previous render result and reuses it if the inputs are the same.
 */
const ChatBubble = React.memo(({ message, isOwnMessage, darkMode }) => {
  // ============================================================
  // ANIMATION using React Native's Animated API
  //
  // EXAM TOPIC: Animations → Animated API
  //
  // The Animated API creates smooth, performant animations.
  //
  // HOW IT WORKS:
  // 1. Create an Animated.Value (the animated variable)
  // 2. Define an animation (timing, spring, decay)
  // 3. Apply the animated value to a style property
  // 4. Start the animation
  //
  // useRef is used to persist the animated value across re-renders
  // without causing a re-render when the value changes.
  // ============================================================

  // Create animated values for the entrance animation
  const fadeAnim = useRef(new Animated.Value(0)).current;   // Opacity: 0 → 1
  const slideAnim = useRef(new Animated.Value(20)).current; // Translate: 20 → 0

  /**
   * Run entrance animation when the bubble first mounts
   *
   * Animated.parallel runs multiple animations simultaneously.
   * Animated.timing creates a linear animation over a duration.
   *
   * useNativeDriver: true — Runs animation on the native thread
   * instead of JavaScript thread. This makes animations smoother
   * (60fps) because they don't compete with JS for CPU time.
   */
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true, // IMPORTANT for performance
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, []); // Run once on mount

  /**
   * Format timestamp to readable time string
   * e.g., "2:30 PM"
   */
  const formatTime = (date) => {
    if (!date) return '';
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <Animated.View
      style={[
        styles.container,
        // Conditional alignment: own messages on right, others on left
        isOwnMessage ? styles.ownContainer : styles.otherContainer,
        // Apply animation transforms
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Sender name (only for received messages) */}
      {!isOwnMessage && (
        <Text style={[styles.senderName, darkMode && styles.darkSenderName]}>
          {message.senderName}
        </Text>
      )}

      {/* Message bubble */}
      <View
        style={[
          styles.bubble,
          isOwnMessage ? styles.ownBubble : styles.otherBubble,
          darkMode && !isOwnMessage && styles.darkOtherBubble,
        ]}
      >
        <Text
          style={[
            styles.messageText,
            isOwnMessage ? styles.ownMessageText : styles.otherMessageText,
            darkMode && !isOwnMessage && styles.darkMessageText,
          ]}
        >
          {message.text}
        </Text>
      </View>

      {/* Timestamp */}
      <Text
        style={[
          styles.timestamp,
          isOwnMessage ? styles.ownTimestamp : styles.otherTimestamp,
          darkMode && styles.darkTimestamp,
        ]}
      >
        {formatTime(message.createdAt)}
      </Text>
    </Animated.View>
  );
});

// ============================================================
// STYLES
//
// EXAM TOPIC: StyleSheet.create()
//
// StyleSheet.create() validates styles at creation time and
// creates an optimized style reference. This is more efficient
// than inline style objects which are re-created every render.
// ============================================================
const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.xs,
    marginHorizontal: SPACING.md,
    maxWidth: '78%',
  },
  ownContainer: {
    alignSelf: 'flex-end', // Align own messages to the right
  },
  otherContainer: {
    alignSelf: 'flex-start', // Align other messages to the left
  },
  senderName: {
    fontSize: FONTS.small,
    color: COLORS.gray,
    marginBottom: 2,
    marginLeft: SPACING.sm,
  },
  darkSenderName: {
    color: COLORS.mediumGray,
  },
  bubble: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
  },
  ownBubble: {
    backgroundColor: COLORS.senderBubble,
    borderBottomRightRadius: SPACING.xs, // Pointed corner effect
  },
  otherBubble: {
    backgroundColor: COLORS.receiverBubble,
    borderBottomLeftRadius: SPACING.xs,
  },
  darkOtherBubble: {
    backgroundColor: COLORS.darkInputBg,
  },
  messageText: {
    fontSize: FONTS.regular,
    lineHeight: 22,
  },
  ownMessageText: {
    color: COLORS.senderText,
  },
  otherMessageText: {
    color: COLORS.receiverText,
  },
  darkMessageText: {
    color: COLORS.darkText,
  },
  timestamp: {
    fontSize: FONTS.tiny,
    marginTop: 2,
  },
  ownTimestamp: {
    color: COLORS.gray,
    textAlign: 'right',
    marginRight: SPACING.xs,
  },
  otherTimestamp: {
    color: COLORS.gray,
    textAlign: 'left',
    marginLeft: SPACING.sm,
  },
  darkTimestamp: {
    color: COLORS.mediumGray,
  },
});

export default ChatBubble;
