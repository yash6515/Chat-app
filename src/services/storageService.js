/**
 * ============================================================
 * STORAGE SERVICE - AsyncStorage & Secure Storage
 * ============================================================
 *
 * EXAM TOPIC: Local Storage & Secure Storage in React Native
 *
 * Two types of local storage are used in this app:
 *
 * 1. AsyncStorage (from @react-native-async-storage/async-storage)
 *    - Stores non-sensitive data as key-value pairs
 *    - Data persists even after app restart
 *    - Similar to localStorage in web browsers
 *    - Use for: user preferences, cached data, theme settings
 *    - Data is NOT encrypted
 *
 * 2. SecureStore (from expo-secure-store)
 *    - Stores sensitive data with encryption
 *    - Uses Keychain (iOS) and Keystore (Android)
 *    - Use for: auth tokens, passwords, API keys
 *    - Data IS encrypted
 *
 * VIVA QUESTION: "Difference between AsyncStorage and SecureStore?"
 * ANSWER: AsyncStorage stores data as plain text — suitable for
 *         preferences and non-sensitive data. SecureStore encrypts
 *         data using the device's secure hardware — suitable for
 *         tokens, passwords, and sensitive information.
 *
 * VIVA QUESTION: "Why not use AsyncStorage for everything?"
 * ANSWER: AsyncStorage data can be accessed if the device is
 *         compromised. SecureStore uses hardware-level encryption,
 *         making it much harder to extract sensitive data.
 * ============================================================
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// ========================
// ASYNC STORAGE OPERATIONS
// ========================

/**
 * Save data to AsyncStorage
 * @param {string} key - The storage key
 * @param {any} value - The data to store (auto-stringified if object)
 *
 * EXAM NOTE: AsyncStorage only stores strings, so we use
 * JSON.stringify() for objects and JSON.parse() when reading back.
 */
export const saveToStorage = async (key, value) => {
  try {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    await AsyncStorage.setItem(key, stringValue);
  } catch (error) {
    console.error('AsyncStorage save error:', error);
  }
};

/**
 * Read data from AsyncStorage
 * @param {string} key - The storage key to read
 * @returns {any} - The stored data (auto-parsed if JSON)
 */
export const getFromStorage = async (key) => {
  try {
    const value = await AsyncStorage.getItem(key);
    if (value === null) return null;

    // Try to parse as JSON, return raw string if parsing fails
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  } catch (error) {
    console.error('AsyncStorage read error:', error);
    return null;
  }
};

/**
 * Remove data from AsyncStorage
 * @param {string} key - The storage key to remove
 */
export const removeFromStorage = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error('AsyncStorage remove error:', error);
  }
};

/**
 * Clear all AsyncStorage data
 * ⚠️ Use carefully — this removes ALL stored data!
 */
export const clearStorage = async () => {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.error('AsyncStorage clear error:', error);
  }
};

// ==========================
// SECURE STORAGE OPERATIONS
// ==========================

/**
 * Save sensitive data to SecureStore
 * @param {string} key - The storage key
 * @param {string} value - The sensitive data to store
 *
 * EXAM NOTE: SecureStore has a 2048-byte limit per value.
 * For larger data, use AsyncStorage with your own encryption.
 */
export const saveSecure = async (key, value) => {
  try {
    await SecureStore.setItemAsync(key, value);
  } catch (error) {
    console.error('SecureStore save error:', error);
  }
};

/**
 * Read sensitive data from SecureStore
 * @param {string} key - The storage key
 * @returns {string|null} - The stored value or null
 */
export const getSecure = async (key) => {
  try {
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.error('SecureStore read error:', error);
    return null;
  }
};

/**
 * Delete sensitive data from SecureStore
 * @param {string} key - The storage key to delete
 */
export const deleteSecure = async (key) => {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error('SecureStore delete error:', error);
  }
};

// ================
// STORAGE KEYS
// ================
// Centralizing key names prevents typos and makes refactoring easier

export const STORAGE_KEYS = {
  USER_SESSION: 'user_session',       // AsyncStorage: cached user data
  THEME_MODE: 'theme_mode',           // AsyncStorage: 'light' or 'dark'
  AUTH_TOKEN: 'auth_token',           // SecureStore: authentication token
  ONBOARDING_DONE: 'onboarding_done', // AsyncStorage: first-time flag
};
