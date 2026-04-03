/**
 * ============================================================
 * REUSABLE INPUT FIELD COMPONENT
 * ============================================================
 *
 * EXAM TOPIC: TextInput Core Component + Reusable Components
 *
 * A customizable text input with label, icon, error display,
 * and support for password visibility toggle.
 *
 * VIVA QUESTION: "Why create reusable components?"
 * ANSWER: Reusable components follow the DRY principle (Don't Repeat
 *         Yourself). Instead of writing TextInput code for every form
 *         field, we create one component and reuse it with different props.
 *         This reduces code duplication and makes maintenance easier.
 * ============================================================
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput, // EXAM: Core Component for text input
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../utils/constants';

/**
 * InputField Component
 *
 * @param {string} label - Label text above the input
 * @param {string} placeholder - Placeholder text inside input
 * @param {string} value - Current input value (controlled component)
 * @param {function} onChangeText - Callback when text changes
 * @param {string} error - Error message to display
 * @param {boolean} secureTextEntry - Whether to hide text (passwords)
 * @param {string} keyboardType - Keyboard type (email-address, numeric, etc.)
 * @param {boolean} darkMode - Theme mode
 * @param {string} autoCapitalize - Auto-capitalize behavior
 * @param {object} rest - Any additional TextInput props
 *
 * EXAM NOTE on Controlled Components:
 * The value prop makes this a "controlled component" — React controls
 * the input's value through state. The input always shows what's in
 * the state variable, and onChangeText updates the state.
 *
 * This is the recommended pattern because:
 * - Single source of truth (state is the authority)
 * - Easy to validate, transform, or reset values
 * - Predictable behavior
 */
const InputField = ({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  darkMode = false,
  autoCapitalize = 'none',
  ...rest
}) => {
  // State to toggle password visibility
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <View style={styles.container}>
      {/* Label */}
      {label && (
        <Text style={[styles.label, darkMode && styles.darkLabel]}>
          {label}
        </Text>
      )}

      {/* Input Container */}
      <View
        style={[
          styles.inputContainer,
          darkMode && styles.darkInputContainer,
          error && styles.errorInputContainer,
        ]}
      >
        {/**
         * EXAM TOPIC: TextInput Core Component
         *
         * TextInput is the core component for entering text.
         * Key props:
         * - value: Current text (for controlled component)
         * - onChangeText: Called when text changes
         * - placeholder: Hint text when empty
         * - secureTextEntry: Hide text (for passwords)
         * - keyboardType: Type of keyboard to show
         * - autoCapitalize: Auto-capitalize behavior
         * - placeholderTextColor: Color of placeholder text
         */}
        <TextInput
          style={[styles.input, darkMode && styles.darkInput]}
          placeholder={placeholder}
          placeholderTextColor={darkMode ? COLORS.mediumGray : COLORS.gray}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          {...rest}
        />

        {/* Password Visibility Toggle Button */}
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            style={styles.eyeButton}
          >
            <Text style={styles.eyeIcon}>
              {isPasswordVisible ? '🙈' : '👁️'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Error Message */}
      {error && (
        <Text style={styles.errorText}>
          ⚠️ {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONTS.medium,
    fontWeight: '600',
    color: COLORS.darkGray,
    marginBottom: SPACING.sm,
  },
  darkLabel: {
    color: COLORS.darkText,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBackground,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  darkInputContainer: {
    backgroundColor: COLORS.darkInputBg,
  },
  errorInputContainer: {
    borderColor: COLORS.accent,
  },
  input: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 2,
    fontSize: FONTS.regular,
    color: COLORS.black,
  },
  darkInput: {
    color: COLORS.darkText,
  },
  eyeButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  eyeIcon: {
    fontSize: 20,
  },
  errorText: {
    fontSize: FONTS.small,
    color: COLORS.accent,
    marginTop: SPACING.xs,
    marginLeft: SPACING.xs,
  },
});

export default InputField;
