/**
 * ============================================================
 * ROOT LAYOUT - App Entry Point & Navigation Setup
 * ============================================================
 *
 * EXAM TOPIC: Expo Router + Navigation + SafeAreaView + StatusBar
 *
 * This is the root layout file for Expo Router. It wraps the
 * entire app with providers and sets up the navigation structure.
 *
 * EXPO ROUTER EXPLANATION:
 * Expo Router uses file-based routing (like Next.js for web).
 * Each file in the /app folder becomes a route:
 * - app/index.js      → "/" (splash screen)
 * - app/login.js       → "/login"
 * - app/signup.js      → "/signup"
 * - app/(main)/home.js → "/home"
 *
 * _layout.js files define the navigation structure (Stack, Tabs, Drawer)
 * for their directory level.
 *
 * VIVA QUESTION: "What is SafeAreaView?"
 * ANSWER: SafeAreaView ensures content is rendered within the safe
 *         area boundaries of a device. It avoids overlapping with
 *         the notch, status bar, or bottom navigation bar on modern
 *         phones with irregular screen shapes.
 * ============================================================
 */

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { AuthProvider } from '../src/context/AuthContext';

/**
 * Prevent the splash screen from auto-hiding
 *
 * EXAM NOTE: This keeps the native splash screen visible until
 * we explicitly call SplashScreen.hideAsync(). This prevents
 * users from seeing a blank white screen while the app loads.
 */
SplashScreen.preventAutoHideAsync();

/**
 * Root Layout Component
 *
 * This component:
 * 1. Wraps the app with SafeAreaProvider (for SafeAreaView)
 * 2. Wraps with AuthProvider (Context API for global auth state)
 * 3. Configures the Stack Navigator
 * 4. Sets the StatusBar style
 */
export default function RootLayout() {
  useEffect(() => {
    // Hide splash screen after a short delay (simulating load time)
    const timer = setTimeout(() => {
      SplashScreen.hideAsync();
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    /**
     * PROVIDERS PATTERN:
     * Providers are nested from outside-in. Each provider makes
     * its data available to all components inside it.
     *
     * SafeAreaProvider → provides safe area measurements
     * AuthProvider → provides auth state & functions
     */
    <SafeAreaProvider>
      <AuthProvider>
          {/**
           * EXAM TOPIC: StatusBar
           *
           * StatusBar controls the appearance of the device's status
           * bar (the bar showing time, battery, wifi at the top).
           *
           * Styles:
           * - 'auto': System default
           * - 'light': White text (for dark backgrounds)
           * - 'dark': Dark text (for light backgrounds)
           * - 'inverted': Opposite of current theme
           */}
          <StatusBar style="auto" />

          {/**
           * EXAM TOPIC: Stack Navigation
           *
           * Stack Navigator shows screens stacked on top of each other.
           * New screens slide in from the right, and going back slides
           * them out. This is the most common navigation pattern.
           *
           * screenOptions applies default options to ALL screens:
           * - headerShown: false → hides the default header
           *   (we'll use custom headers for a better design)
           * - animation: 'slide_from_right' → screen transition animation
           */}
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
            }}
          >
            {/* Public Screens */}
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
            <Stack.Screen name="login" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="signup" options={{ animation: 'slide_from_bottom' }} />

            {/* This enables (main) group routing automatically */}
            <Stack.Screen name="(main)" options={{ headerShown: false }} />
          </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
