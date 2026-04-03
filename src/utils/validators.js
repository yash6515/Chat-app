/**
 * ============================================================
 * FORM VALIDATION UTILITIES
 * ============================================================
 *
 * EXAM TOPIC: Form Handling & Validation
 *
 * Validation ensures users enter correct data before sending it
 * to the server. This saves bandwidth, improves UX, and prevents
 * invalid data from entering the database.
 *
 * VIVA QUESTION: "Why validate on the client side?"
 * ANSWER: Client-side validation provides instant feedback to users
 *         without waiting for a server response. However, server-side
 *         validation is also needed for security (client can be bypassed).
 * ============================================================
 */

/**
 * Validate Email Format
 * Uses a Regular Expression (regex) to check if the email follows
 * the standard format: something@domain.extension
 *
 * @param {string} email - The email address to validate
 * @returns {boolean} - true if valid, false if invalid
 *
 * EXAM NOTE: Regex /\S+@\S+\.\S+/ means:
 * \S+ = one or more non-whitespace characters
 * @   = literal @ symbol
 * \.  = literal dot
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate Password Strength
 * Checks if password meets minimum security requirements.
 *
 * @param {string} password - The password to validate
 * @returns {object} - { isValid: boolean, message: string }
 */
export const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return {
      isValid: false,
      message: 'Password must be at least 6 characters long',
    };
  }
  if (!/[A-Z]/.test(password)) {
    return {
      isValid: false,
      message: 'Password must contain at least one uppercase letter',
    };
  }
  if (!/[0-9]/.test(password)) {
    return {
      isValid: false,
      message: 'Password must contain at least one number',
    };
  }
  return { isValid: true, message: '' };
};

/**
 * Validate Required Field
 * Simply checks if a field is not empty after trimming whitespace.
 *
 * @param {string} value - The field value to check
 * @param {string} fieldName - Name of the field (for error message)
 * @returns {object} - { isValid: boolean, message: string }
 */
export const validateRequired = (value, fieldName) => {
  if (!value || value.trim() === '') {
    return {
      isValid: false,
      message: `${fieldName} is required`,
    };
  }
  return { isValid: true, message: '' };
};

/**
 * Validate Entire Login Form
 * Combines multiple validations for the login form.
 * Returns all errors found so user can fix them at once.
 */
export const validateLoginForm = (email, password) => {
  const errors = {};

  if (!validateEmail(email)) {
    errors.email = 'Please enter a valid email address';
  }
  if (!password || password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate Entire Signup Form
 * More thorough validation including name and password confirmation.
 */
export const validateSignupForm = (name, email, password, confirmPassword) => {
  const errors = {};

  const nameCheck = validateRequired(name, 'Name');
  if (!nameCheck.isValid) errors.name = nameCheck.message;

  if (!validateEmail(email)) {
    errors.email = 'Please enter a valid email address';
  }

  const passwordCheck = validatePassword(password);
  if (!passwordCheck.isValid) errors.password = passwordCheck.message;

  if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
