/**
 * ============================================================
 * SIGNUP SCREEN
 * ============================================================
 *
 * EXAM TOPICS COVERED:
 * - Form Handling & Validation (with multiple fields)
 * - Firebase Authentication (signup)
 * - Firestore (storing user profile data)
 * - useState for managing multiple form states
 * - Error Handling
 *
 * FLOW:
 * 1. User fills in name, email, password, confirm password
 * 2. Client-side validation checks all fields
 * 3. Firebase creates a new auth account
 * 4. User profile is stored in Firestore "users" collection
 * 5. AuthContext updates global state
 * 6. App navigates to Home Screen
 * ============================================================
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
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
import { validateSignupForm } from '../src/utils/validators';
import { COLORS, FONTS, SPACING, RADIUS } from '../src/utils/constants';

export default function SignupScreen() {
  // Form state — each field has its own state variable
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signUp, darkMode } = useAuth();
  const router = useRouter();

  // Entrance animation
  const formAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(formAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  /**
   * Handle Signup Form Submission
   *
   * Similar to login but with additional validation for name
   * and password confirmation matching.
   */
  const handleSignup = async () => {
    setErrors({});
    setAuthError('');

    // Validate all form fields
    const validation = validateSignupForm(
      name.trim(),
      email.trim(),
      password,
      confirmPassword
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await signUp(name.trim(), email.trim(), password);
      router.replace('/(main)/home');
    } catch (error) {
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
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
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
            {/* Header */}
            <View style={styles.headerSection}>
              <Text style={styles.logoIcon}>🚀</Text>
              <Text style={[styles.title, darkMode && styles.darkText]}>
                Create Account
              </Text>
              <Text style={[styles.subtitle, darkMode && styles.darkSubText]}>
                Join ChatApp and start messaging
              </Text>
            </View>

            {/* Form Card */}
            <View style={[styles.formCard, darkMode && styles.darkCard]}>
              {/* Auth Error Banner */}
              {authError !== '' && (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{authError}</Text>
                </View>
              )}

              {/* Name Input */}
              <InputField
                label="Full Name"
                placeholder="Enter your full name"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                error={errors.name}
                autoCapitalize="words"
                darkMode={darkMode}
              />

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
                placeholder="Min 6 chars, 1 uppercase, 1 number"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errors.password) setErrors({ ...errors, password: '' });
                }}
                error={errors.password}
                secureTextEntry={true}
                darkMode={darkMode}
              />

              {/* Confirm Password Input */}
              <InputField
                label="Confirm Password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                }}
                error={errors.confirmPassword}
                secureTextEntry={true}
                darkMode={darkMode}
              />

              {/* Signup Button */}
              <TouchableOpacity
                style={[styles.signupButton, isSubmitting && styles.disabledButton]}
                onPress={handleSignup}
                disabled={isSubmitting}
                activeOpacity={0.8}
              >
                <Text style={styles.signupButtonText}>
                  {isSubmitting ? 'Creating Account...' : 'Create Account'}
                </Text>
              </TouchableOpacity>

              {/* Login Link */}
              <View style={styles.loginLink}>
                <Text style={[styles.loginText, darkMode && styles.darkSubText]}>
                  Already have an account?{' '}
                </Text>
                <TouchableOpacity onPress={() => router.back()}>
                  <Text style={styles.loginLinkText}>Sign In</Text>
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
    paddingVertical: SPACING.xxl,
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
  signupButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.lg,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  disabledButton: {
    backgroundColor: COLORS.primaryLight,
  },
  signupButtonText: {
    color: COLORS.white,
    fontSize: FONTS.regular,
    fontWeight: '700',
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.xl,
  },
  loginText: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
  },
  loginLinkText: {
    fontSize: FONTS.medium,
    color: COLORS.primary,
    fontWeight: '700',
  },
});
