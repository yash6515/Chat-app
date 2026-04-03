/**
 * ============================================================
 * LOADING SPINNER COMPONENT
 * ============================================================
 *
 * EXAM TOPIC: Reusable Components + Animation
 *
 * A reusable loading indicator shown during async operations
 * (API calls, authentication, data fetching).
 *
 * Shows a spinning animation and optional loading text.
 * ============================================================
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING } from '../utils/constants';

/**
 * LoadingSpinner Component
 *
 * @param {string} message - Optional loading message
 * @param {boolean} darkMode - Current theme mode
 * @param {string} size - 'small' or 'large'
 *
 * EXAM NOTE on Animated.loop:
 * Animated.loop() repeats an animation infinitely.
 * Combined with Easing.linear, it creates a smooth
 * continuous rotation effect.
 */
const LoadingSpinner = ({ message = 'Loading...', darkMode = false, size = 'large' }) => {
  // Animated value for rotation
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    /**
     * Rotation Animation
     *
     * Animated.loop creates an infinite loop of the timing animation.
     * The value goes from 0 to 1 over 1 second, then resets and repeats.
     *
     * interpolate() maps the 0-1 value to a rotation string '0deg' to '360deg'.
     */
    const spinAnimation = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear, // Constant speed (no acceleration)
        useNativeDriver: true,
      })
    );
    spinAnimation.start();

    // Cleanup: Stop animation on unmount
    return () => spinAnimation.stop();
  }, [spinAnim]);

  // Convert 0-1 animated value to '0deg'-'360deg' rotation
  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const spinnerSize = size === 'small' ? 24 : 40;

  return (
    <View style={[styles.container, darkMode && styles.darkContainer]}>
      <Animated.View
        style={[
          styles.spinner,
          {
            width: spinnerSize,
            height: spinnerSize,
            borderRadius: spinnerSize / 2,
            transform: [{ rotate: spin }],
          },
        ]}
      />
      {message && (
        <Text style={[styles.message, darkMode && styles.darkText]}>
          {message}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  darkContainer: {
    backgroundColor: COLORS.darkBackground,
  },
  spinner: {
    borderWidth: 3,
    borderColor: COLORS.mediumGray,
    borderTopColor: COLORS.primary,
    marginBottom: SPACING.md,
  },
  message: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
    marginTop: SPACING.sm,
  },
  darkText: {
    color: COLORS.darkText,
  },
});

export default LoadingSpinner;
