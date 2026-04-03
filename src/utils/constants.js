/**
 * ============================================================
 * APP CONSTANTS & THEME
 * ============================================================
 *
 * Centralizing colors, sizes, and strings in one file makes the
 * app easier to maintain. To change the entire color scheme,
 * you only need to edit this one file.
 *
 * EXAM NOTE: This is a best practice called "Single Source of Truth"
 * ============================================================
 */

// Color palette for the app theme
export const COLORS = {
  // Primary brand colors
  primary: '#4A90D9',        // Main blue color
  primaryDark: '#2E6DB4',    // Darker blue for pressed states
  primaryLight: '#7BB3E8',   // Lighter blue for backgrounds

  // Accent colors
  accent: '#FF6B6B',         // Red accent for important actions
  success: '#4CAF50',        // Green for success states
  warning: '#FF9800',        // Orange for warnings
  online: '#4CAF50',         // Green dot for online status

  // Neutral colors
  white: '#FFFFFF',
  black: '#000000',
  gray: '#9E9E9E',
  lightGray: '#F5F5F5',
  mediumGray: '#E0E0E0',
  darkGray: '#424242',

  // Chat bubble colors
  senderBubble: '#4A90D9',   // Blue bubble for sent messages
  receiverBubble: '#F0F0F0', // Gray bubble for received messages
  senderText: '#FFFFFF',     // White text on blue bubble
  receiverText: '#333333',   // Dark text on gray bubble

  // Background colors
  background: '#F8F9FA',
  cardBackground: '#FFFFFF',
  inputBackground: '#F0F2F5',

  // Dark mode colors
  darkBackground: '#121212',
  darkCard: '#1E1E1E',
  darkText: '#E0E0E0',
  darkInputBg: '#2C2C2C',
};

// Font sizes for consistent typography
export const FONTS = {
  tiny: 10,
  small: 12,
  medium: 14,
  regular: 16,
  large: 18,
  xlarge: 22,
  xxlarge: 28,
  title: 32,
};

// Spacing for consistent margins and padding
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Border radius values
export const RADIUS = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  full: 50, // For circular elements
};

// Default avatar for users without a profile picture
export const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?background=4A90D9&color=fff&size=128&name=';

// API endpoint for demonstrating networking (using a free API)
export const QUOTES_API = 'https://dummyjson.com/quotes?limit=5';
