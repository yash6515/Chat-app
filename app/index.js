/**
 * ============================================================
 * SPLASH SCREEN - App Landing Screen
 * ============================================================
 *
 * EXAM TOPIC: Splash Screen + Animations + useEffect + Navigation
 *
 * This is the first screen users see when opening the app.
 * It shows a branded animation, then redirects to:
 * - Home Screen (if already logged in)
 * - Login Screen (if not logged in)
 *
 * VIVA QUESTION: "What is a Splash Screen?"
 * ANSWER: A splash screen is the initial screen shown while the
 *         app loads. It typically displays the app logo/brand and
 *         performs background tasks (checking auth, loading data).
 *         It improves perceived performance and user experience.
 * ============================================================
 */

import React, { useEffect, useRef } from 'react';
import {
  View,       // EXAM: Core layout component (like a <div>)
  Text,       // EXAM: Core text component (required for all text)
  Animated,   // EXAM: Animation API
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { COLORS, FONTS, SPACING } from '../src/utils/constants';

export default function SplashScreen() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  // Create animated values for the entrance animation
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(50)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;

  /**
   * Run entrance animations when the screen mounts
   *
   * EXAM NOTE: Animated.sequence runs animations one after another.
   * Animated.spring creates a bouncy physics-based animation.
   * Animated.timing creates a smooth time-based animation.
   */
  useEffect(() => {
    Animated.sequence([
      // First: Logo fades in and scales up with a spring effect
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 4,     // Lower = more bouncy
          tension: 40,     // Higher = faster spring
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      // Then: Title slides up
      Animated.timing(titleSlide, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
      // Then: Subtitle fades in
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  /**
   * Navigate after animations complete and auth state is determined
   *
   * EXAM NOTE: The dependency array [loading, isAuthenticated] means
   * this effect runs whenever either of these values change.
   */
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        if (isAuthenticated) {
          // User is logged in → go to home
          router.replace('/(main)/home');
        } else {
          // User is not logged in → go to login
          router.replace('/login');
        }
      }, 2500); // Wait 2.5 seconds for animations to complete
      return () => clearTimeout(timer);
    }
  }, [loading, isAuthenticated]);

  return (
    <View style={styles.container}>
      {/* Animated Logo */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Text style={styles.logoIcon}>💬</Text>
      </Animated.View>

      {/* Animated Title */}
      <Animated.View
        style={{
          opacity: logoOpacity,
          transform: [{ translateY: titleSlide }],
        }}
      >
        <Text style={styles.title}>ChatApp</Text>
      </Animated.View>

      {/* Animated Subtitle */}
      <Animated.View style={{ opacity: subtitleOpacity }}>
        <Text style={styles.subtitle}>Connect with friends instantly</Text>
      </Animated.View>

      {/* Loading dots at the bottom */}
      <View style={styles.loadingContainer}>
        <Animated.View style={[styles.loadingDot, { opacity: subtitleOpacity }]}>
          <Text style={styles.loadingText}>Loading...</Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, // Take up all available space
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  logoIcon: {
    fontSize: 50,
  },
  title: {
    fontSize: FONTS.title,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONTS.regular,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  loadingContainer: {
    position: 'absolute',
    bottom: 60,
  },
  loadingDot: {
    alignItems: 'center',
  },
  loadingText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: FONTS.medium,
  },
});
