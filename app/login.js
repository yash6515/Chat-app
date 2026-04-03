/**
 * ============================================================
 * LOGIN SCREEN
 * ============================================================
 *
 * EXAM TOPICS COVERED:
 * - Form Handling & Validation
 * - useState for form state management
 * - Firebase Authentication (login)
 * - Context API usage (useAuth hook)
 * - ScrollView Core Component
 * - Error Handling with user-friendly messages
 * - SafeAreaView usage
 * - Navigation with Expo Router
 *
 * VIVA QUESTION: "Explain the login flow in your app."
 * ANSWER:
 * 1. User enters email and password
 * 2. Client-side validation checks format
 * 3. If valid, call Firebase signInWithEmailAndPassword
 * 4. Firebase verifies credentials and returns user object
 * 5. onAuthStateChanged listener in AuthContext detects the login
 * 6. AuthContext updates the global state with user data
 * 7. App navigates to Home Screen
 * ============================================================
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,        // EXAM: Core Component for scrollable content
  TouchableOpacity,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import InputField from '../src/components/InputField';
import { validateLoginForm } from '../src/utils/validators';
import { COLORS, FONTS, SPACING, RADIUS } from '../src/utils/constants';

export default function LoginScreen() {
  // ============================================================
  // STATE VARIABLES using useState
  //
  // Each useState call creates an independent state variable.
  // When any state changes, React re-renders this component.
  // ============================================================

  const [email, setEmail] = useState('');          // Email input value
  const [password, setPassword] = useState('');    // Password input value
  const [errors, setErrors] = useState({});        // Validation errors
  const [authError, setAuthError] = useState('');  // Firebase auth error
  const [isSubmitting, setIsSubmitting] = useState(false); // Loading state

  // Get login function and darkMode from AuthContext
  const { login, darkMode } = useAuth();
  const router = useRouter();

  // Animation for the form entrance
  const formAnim = useRef(new Animated.Value(0)).current;

  // Run entrance animation on mount
  useEffect(() => {
    Animated.timing(formAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  /**
   * Handle Login Form Submission
   *
   * This function:
   * 1. Validates the form fields
   * 2. Calls Firebase login if valid
   * 3. Navigates to home on success
   * 4. Shows error message on failure
   */
  const handleLogin = async () => {
    // Clear previous errors
    setErrors({});
    setAuthError('');

    // Step 1: Validate form fields
    const validation = validateLoginForm(email.trim(), password);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return; // Stop if validation fails
    }

    // Step 2: Attempt Firebase login
    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      // Success! Navigation is handled by AuthContext + router
      router.replace('/(main)/home');
    } catch (error) {
      // Show user-friendly error message
      setAuthError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, darkMode && styles.darkSafeArea]}
      edges={['top', 'bottom']}
    >
      {/**
       * EXAM TOPIC: KeyboardAvoidingView
       *
       * KeyboardAvoidingView automatically adjusts its position
       * when the soft keyboard appears, preventing inputs from
       * being hidden behind the keyboard.
       *
       * behavior prop:
       * - 'padding' (iOS): Adds padding at the bottom
       * - 'height' (Android): Adjusts the height
       */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/**
         * EXAM TOPIC: ScrollView Core Component
         *
         * ScrollView renders all children at once and allows scrolling.
         * Use it when content might exceed the screen height.
         *
         * IMPORTANT: ScrollView vs FlatList:
         * - ScrollView: Renders ALL children at once → good for small lists
         * - FlatList: Renders only visible items → good for large lists
         *
         * contentContainerStyle: Styles the inner container of ScrollView
         * keyboardShouldPersistTaps: 'handled' → Dismiss keyboard on tap
         */}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={{
              opacity: formAnim,
              transform: [{
                translateY: formAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [30, 0],
                }),
              }],
            }}
          >
            {/* Header Section */}
            <View style={styles.headerSection}>
              <Text style={styles.logoIcon}>💬</Text>
              <Text style={[styles.title, darkMode && styles.darkText]}>
                Welcome Back!
              </Text>
              <Text style={[styles.subtitle, darkMode && styles.darkSubText]}>
                Sign in to continue chatting
              </Text>
            </View>

            {/* Form Section */}
            <View style={[styles.formCard, darkMode && styles.darkCard]}>
              {/* Auth Error Banner */}
              {authError !== '' && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{authError}</Text>
                </View>
              )}

              {/* Email Input */}
              <InputField
                label="Email Address"
                placeholder="Enter your email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                error={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                darkMode={darkMode}
              />

              {/* Password Input */}
              <InputField
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors({ ...errors, password: '' });
                }}
                error={errors.password}
                secureTextEntry={true}
                darkMode={darkMode}
              />

              {/* Login Button */}
              <TouchableOpacity
                style={[styles.loginButton, isSubmitting && styles.disabledButton]}
                onPress={handleLogin}
                disabled={isSubmitting}
                activeOpacity={0.8}
              >
                <Text style={styles.loginButtonText}>
                  {isSubmitting ? 'Signing In...' : 'Sign In'}
                </Text>
              </TouchableOpacity>

              {/* Signup Link */}
              <View style={styles.signupLink}>
                <Text style={[styles.signupText, darkMode && styles.darkSubText]}>
                  Don't have an account?{' '}
                </Text>
                <TouchableOpacity onPress={() => router.push('/signup')}>
                  <Text style={styles.signupLinkText}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxxl,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  logoIcon: {
    fontSize: 60,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.xxlarge,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  darkText: {
    color: COLORS.darkText,
  },
  subtitle: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
  darkSubText: {
    color: COLORS.mediumGray,
  },
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.xxl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  darkCard: {
    backgroundColor: COLORS.darkCard,
  },
  errorBanner: {
    backgroundColor: '#FFEBEE',
    padding: SPACING.md,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.lg,
  },
  errorBannerText: {
    color: COLORS.accent,
    fontSize: FONTS.small,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.lg,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  disabledButton: {
    backgroundColor: COLORS.primaryLight,
  },
  loginButtonText: {
    color: COLORS.white,
    fontSize: FONTS.regular,
    fontWeight: '700',
  },
  signupLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.xl,
  },
  signupText: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
  },
  signupLinkText: {
    fontSize: FONTS.medium,
    color: COLORS.primary,
    fontWeight: '700',
  },
});
