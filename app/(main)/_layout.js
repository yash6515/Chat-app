/**
 * ============================================================
 * MAIN LAYOUT - Stack Navigation for Authenticated Screens
 * ============================================================
 *
 * EXAM TOPIC: Navigation + Nested Layouts
 *
 * This layout uses Stack navigation for the authenticated screens.
 * A custom side drawer is implemented as a modal overlay (pure JS),
 * making it compatible with Expo Go without native module issues.
 *
 * NAVIGATION TYPES (for exam):
 * 1. Stack Navigation: Screens stack on top of each other (like pages)
 * 2. Tab Navigation: Tabs at the bottom for switching screens
 * 3. Drawer Navigation: Side menu for navigation
 *
 * VIVA QUESTION: "Can you combine multiple navigation types?"
 * ANSWER: Yes! React Navigation supports nesting navigators.
 *         Here we use a Stack inside the root Stack, creating
 *         a nested navigation structure.
 * ============================================================
 */

import React from 'react';
import { Stack } from 'expo-router';

/**
 * Main Layout Component
 *
 * Configures Stack navigator for authenticated screens.
 * The drawer menu is implemented inside each screen as a
 * modal overlay for maximum Expo Go compatibility.
 */
export default function MainLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="home" options={{ animation: 'fade' }} />
      <Stack.Screen name="profile" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen
        name="chat"
        options={{ animation: 'slide_from_right' }}
      />
    </Stack>
  );
}
