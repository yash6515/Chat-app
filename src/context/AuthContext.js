/**
 * ============================================================
 * AUTH CONTEXT - Global State Management with Context API
 * ============================================================
 *
 * EXAM TOPIC: Advanced State Management → Context API
 *
 * WHAT IS CONTEXT API?
 * Context API is React's built-in solution for sharing state across
 * multiple components WITHOUT passing props through every level
 * (this problem is called "prop drilling").
 *
 * HOW IT WORKS:
 * 1. createContext() — Creates a context object
 * 2. Provider — Wraps the app and provides the shared state
 * 3. useContext() — Any child component can access the shared state
 *
 * ANALOGY: Think of Context like a radio station:
 * - Provider = the radio station (broadcasts data)
 * - useContext() = a radio receiver (tunes in to get the data)
 * - Any component in the tree can "tune in" without wires (props)
 *
 * VIVA QUESTION: "Why use Context API instead of passing props?"
 * ANSWER: When many nested components need the same data (like user
 *         auth status), passing props through every level is messy
 *         and hard to maintain. Context lets any component access
 *         shared data directly, regardless of nesting depth.
 *
 * VIVA QUESTION: "Context API vs Redux?"
 * ANSWER: Context is built into React — no extra library needed.
 *         Redux is more powerful with middleware, dev tools, and
 *         time-travel debugging. For simple apps, Context is enough.
 *         For complex apps with many state updates, Redux is better.
 *
 * IN THIS APP: AuthContext shares the logged-in user's data and
 * authentication functions (login, signup, logout) globally.
 * ============================================================
 */

import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import { signUpUser, loginUser, logoutUser, getUserProfile } from '../services/authService';
import {
  saveToStorage,
  getFromStorage,
  removeFromStorage,
  saveSecure,
  deleteSecure,
  STORAGE_KEYS,
} from '../services/storageService';

/**
 * Step 1: Create the Context
 *
 * createContext() creates a Context object. When React renders a
 * component that subscribes to this Context, it will read the
 * current value from the closest matching Provider above it.
 */
const AuthContext = createContext(null);

/**
 * Step 2: Create the Provider Component
 *
 * The Provider wraps the entire app (in _layout.js) and makes
 * the auth state available to all child components.
 *
 * @param {object} props.children - All child components to wrap
 */
export const AuthProvider = ({ children }) => {
  // ============================================================
  // STATE MANAGEMENT using useState hook
  //
  // EXAM TOPIC: useState Hook
  //
  // useState is a React Hook that lets functional components
  // have state variables. It returns an array with two elements:
  // 1. The current state value
  // 2. A function to update the state
  //
  // When the state updates, React re-renders the component
  // with the new value.
  //
  // Syntax: const [value, setValue] = useState(initialValue);
  // ============================================================

  const [user, setUser] = useState(null);          // Current logged-in user
  const [userProfile, setUserProfile] = useState(null); // User's Firestore data
  const [loading, setLoading] = useState(true);    // App loading state
  const [darkMode, setDarkMode] = useState(false); // Theme preference

  // ============================================================
  // useEffect Hook - Side Effects
  //
  // EXAM TOPIC: useEffect Hook
  //
  // useEffect runs code AFTER the component renders. It's used for
  // "side effects" like:
  // - Fetching data from an API
  // - Setting up subscriptions/listeners
  // - Reading from storage
  // - Updating the document title
  //
  // SYNTAX:
  // useEffect(() => {
  //   // Code to run after render
  //   return () => { /* Cleanup code (runs on unmount) */ };
  // }, [dependencies]);
  //
  // DEPENDENCY ARRAY:
  // - []  = Run only once (on mount) — like componentDidMount
  // - [x] = Run when 'x' changes — like componentDidUpdate
  // - (none) = Run after EVERY render — rarely used
  //
  // CLEANUP FUNCTION:
  // The returned function runs when the component unmounts.
  // Used to unsubscribe from listeners, clear timers, etc.
  // ============================================================

  useEffect(() => {
    /**
     * Firebase Auth State Listener
     *
     * onAuthStateChanged is a Firebase listener that fires whenever
     * the user's auth state changes (login, logout, token refresh).
     *
     * This is the PRIMARY way to track if a user is logged in.
     * It fires immediately with the current state, then again
     * whenever the state changes.
     */
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in
        setUser(firebaseUser);

        // Fetch additional profile data from Firestore
        // Use a timeout so the app doesn't hang if network is slow
        try {
          const profilePromise = getUserProfile(firebaseUser.uid);
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Profile fetch timeout')), 5000)
          );

          // Race: whichever finishes first wins
          const profile = await Promise.race([profilePromise, timeoutPromise])
            .catch(() => null); // If timeout or error, continue with null
          setUserProfile(profile);

          // Cache user session in AsyncStorage for faster app startup
          await saveToStorage(STORAGE_KEYS.USER_SESSION, {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
          });

          // Store auth token securely using SecureStore
          try {
            const token = await firebaseUser.getIdToken();
            await saveSecure(STORAGE_KEYS.AUTH_TOKEN, token);
          } catch (tokenErr) {
            console.log('Token storage skipped (offline)');
          }
        } catch (error) {
          console.log('Profile fetch skipped (offline mode):', error.message);
        }
      } else {
        // User is signed out
        setUser(null);
        setUserProfile(null);

        // Clear stored session data
        await removeFromStorage(STORAGE_KEYS.USER_SESSION);
        await deleteSecure(STORAGE_KEYS.AUTH_TOKEN);
      }
      setLoading(false); // Done checking auth state
    });

    // Load saved theme preference
    loadThemePreference();

    // CLEANUP: Unsubscribe from listener when component unmounts
    // This prevents memory leaks!
    return () => unsubscribe();
  }, []); // Empty dependency array = run once on mount

  /**
   * Load Dark Mode Preference from AsyncStorage
   *
   * This demonstrates reading persisted settings on app startup.
   */
  const loadThemePreference = async () => {
    const savedTheme = await getFromStorage(STORAGE_KEYS.THEME_MODE);
    if (savedTheme === 'dark') {
      setDarkMode(true);
    }
  };

  // ============================================================
  // useCallback Hook - Memoized Functions
  //
  // EXAM TOPIC: Performance Optimization → useCallback
  //
  // useCallback returns a memoized version of a function that only
  // changes if its dependencies change. This prevents unnecessary
  // re-renders of child components that receive functions as props.
  //
  // Without useCallback: A new function is created every render,
  // causing child components to re-render even if nothing changed.
  //
  // With useCallback: The same function reference is reused,
  // so child components skip unnecessary re-renders.
  //
  // Syntax: const fn = useCallback(() => { ... }, [dependencies]);
  // ============================================================

  /**
   * Handle User Signup
   * Wrapped in useCallback to prevent unnecessary re-renders
   */
  const handleSignUp = useCallback(async (name, email, password) => {
    setLoading(true);
    try {
      const newUser = await signUpUser(name, email, password);
      // Auth state listener will automatically update the user state
      return newUser;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Handle User Login
   */
  const handleLogin = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const loggedInUser = await loginUser(email, password);
      return loggedInUser;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Handle User Logout
   */
  const handleLogout = useCallback(async () => {
    try {
      await logoutUser();
      // Auth state listener will automatically clear the user state
    } catch (error) {
      throw error;
    }
  }, []);

  /**
   * Toggle Dark Mode
   * Saves preference to AsyncStorage so it persists across app restarts
   */
  const toggleDarkMode = useCallback(async () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    await saveToStorage(STORAGE_KEYS.THEME_MODE, newMode ? 'dark' : 'light');
  }, [darkMode]);

  // ============================================================
  // CONTEXT VALUE
  //
  // This object contains everything that child components can access.
  // Any component that calls useContext(AuthContext) gets this object.
  // ============================================================
  const contextValue = {
    user,               // Firebase user object (null if logged out)
    userProfile,        // Firestore user data (name, avatar, etc.)
    loading,            // Whether auth state is being checked
    darkMode,           // Current theme mode
    signUp: handleSignUp,
    login: handleLogin,
    logout: handleLogout,
    toggleDarkMode,
    isAuthenticated: !!user, // Boolean: true if user exists
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Step 3: Custom Hook to Use the Context
 *
 * This is a convenience hook that wraps useContext(AuthContext).
 * Instead of importing both useContext and AuthContext in every file,
 * components just import and call useAuth().
 *
 * EXAM NOTE: Custom hooks must start with "use" (React convention).
 *
 * Usage in any component:
 * const { user, login, logout } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
