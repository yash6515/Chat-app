/**
 * ============================================================
 * FIREBASE CONFIGURATION & INITIALIZATION
 * ============================================================
 *
 * EXAM TOPIC: Backend Integration with Firebase
 *
 * Firebase is a Backend-as-a-Service (BaaS) by Google that provides:
 * - Authentication (login/signup with email, Google, etc.)
 * - Firestore (NoSQL cloud database with real-time sync)
 * - Realtime Database (JSON-based real-time database)
 * - Cloud Storage (file uploads)
 *
 * VIVA QUESTION: "Why use Firebase in React Native?"
 * ANSWER: Firebase provides ready-made backend services like auth,
 *         database, and storage — eliminating the need to build a
 *         custom server. It supports real-time data synchronization
 *         which is perfect for chat applications.
 *
 * SETUP STEPS:
 * 1. Go to https://console.firebase.google.com
 * 2. Create a new project (e.g., "ChatApp")
 * 3. Enable Authentication → Email/Password sign-in method
 * 4. Create a Firestore Database (start in test mode)
 * 5. Go to Project Settings → Web App → Copy the config below
 * 6. Replace the firebaseConfig values with YOUR project's values
 * ============================================================
 */

import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ IMPORTANT: Replace these with YOUR Firebase project credentials
// You get these from Firebase Console → Project Settings → Your Apps → Web App
const firebaseConfig = {
  apiKey: "AIzaSyD51iX6OxaLcGJnqs7zHJlgrTCcPMuvUu0",
  authDomain: "moblie-app-41bc7.firebaseapp.com",
  projectId: "moblie-app-41bc7",
  storageBucket: "moblie-app-41bc7.firebasestorage.app",
  messagingSenderId: "586543961245",
  appId: "1:586543961245:web:aa41510dc253554a9b7074",
  measurementId: "G-MGBDEHKLWB"
};

/**
 * Initialize Firebase App
 * This creates the main Firebase instance that all services use.
 * Think of it like connecting to the Firebase server.
 */
const app = initializeApp(firebaseConfig);

/**
 * Initialize Firebase Auth with AsyncStorage Persistence
 *
 * EXAM NOTE: getReactNativePersistence(AsyncStorage) ensures that
 * the user stays logged in even after closing the app. Without this,
 * users would have to login every time they open the app.
 *
 * This is React Native specific — web apps use browser cookies instead.
 */
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

/**
 * Initialize Firestore Database
 *
 * Firestore is a NoSQL document database. Data is organized as:
 * - Collections (like tables) → e.g., "users", "messages"
 * - Documents (like rows) → e.g., a specific user's data
 * - Fields (like columns) → e.g., name, email, avatar
 *
 * VIVA QUESTION: "Difference between Firestore and Realtime Database?"
 * ANSWER: Firestore supports complex queries, offline sync, and
 *         structured data with collections/documents. Realtime DB
 *         stores data as one large JSON tree — simpler but less flexible.
 *
 * OFFLINE PERSISTENCE: initializeFirestore with persistentLocalCache
 * enables offline support — the app caches data locally and syncs
 * when the network is available again.
 */
const db = initializeFirestore(app, {
  localCache: persistentLocalCache(),
  experimentalForceLongPolling: true, // Fixes connectivity in Expo Go
});

// Export so other files can use these Firebase services
export { auth, db };
export default app;
