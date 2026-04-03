/**
 * ============================================================
 * AUTHENTICATION SERVICE
 * ============================================================
 *
 * EXAM TOPIC: Firebase Authentication + Firestore Integration
 *
 * This service handles all authentication-related operations:
 * - User signup (create account)
 * - User login (sign in)
 * - User logout (sign out)
 * - Session persistence
 *
 * VIVA QUESTION: "How does Firebase Authentication work?"
 * ANSWER: Firebase Auth manages user identities. When a user signs up,
 *         Firebase creates a unique UID and stores credentials securely.
 *         On login, it verifies credentials and returns an auth token.
 *         This token is used to identify the user in subsequent requests.
 *
 * WHY SEPARATE SERVICE FILE?
 * Keeping Firebase logic in a service file follows the "Separation of
 * Concerns" principle. Screens handle UI, services handle business logic.
 * This makes code reusable, testable, and easier to maintain.
 * ============================================================
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';

/**
 * Sign Up a New User
 *
 * FLOW:
 * 1. Create user in Firebase Auth (email + password)
 * 2. Update the user's display name in Auth profile
 * 3. Create a user document in Firestore "users" collection
 *
 * @param {string} name - User's display name
 * @param {string} email - User's email address
 * @param {string} password - User's password (min 6 chars)
 * @returns {object} - The created user object
 *
 * EXAM NOTE: createUserWithEmailAndPassword is an async function
 * that returns a Promise. We use async/await to handle it cleanly.
 */
export const signUpUser = async (name, email, password) => {
  try {
    // Step 1: Create the user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    // Step 2: Update the display name in the Auth profile
    await updateProfile(user, { displayName: name });

    // Step 3: Store additional user data in Firestore
    // This is needed because Auth only stores email and password
    // We need a Firestore doc to store name, avatar, status, etc.
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      name: name,
      email: email,
      avatar: '',
      status: 'Hey there! I am using ChatApp',
      online: true,
      createdAt: serverTimestamp(), // Server-side timestamp
      lastSeen: serverTimestamp(),
    });

    return user;
  } catch (error) {
    // Re-throw with a user-friendly message
    throw getAuthErrorMessage(error.code);
  }
};

/**
 * Login an Existing User
 *
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {object} - The authenticated user object
 *
 * EXAM NOTE: signInWithEmailAndPassword checks the credentials
 * against Firebase Auth. If valid, it returns the user data
 * and sets up an auth session automatically.
 */
export const loginUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    // Update online status in Firestore when user logs in
    await updateDoc(doc(db, 'users', userCredential.user.uid), {
      online: true,
      lastSeen: serverTimestamp(),
    });

    return userCredential.user;
  } catch (error) {
    throw getAuthErrorMessage(error.code);
  }
};

/**
 * Logout the Current User
 *
 * EXAM NOTE: signOut() clears the auth session.
 * We also update Firestore to mark the user as offline.
 */
export const logoutUser = async () => {
  try {
    const currentUser = auth.currentUser;

    // Mark user as offline before signing out
    if (currentUser) {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        online: false,
        lastSeen: serverTimestamp(),
      });
    }

    await signOut(auth);
  } catch (error) {
    throw new Error('Failed to logout. Please try again.');
  }
};

/**
 * Get User Profile from Firestore
 *
 * @param {string} uid - User's unique ID
 * @returns {object|null} - User data or null if not found
 */
export const getUserProfile = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    }
    return null;
  } catch (error) {
    throw new Error('Failed to fetch user profile');
  }
};

/**
 * Convert Firebase Error Codes to User-Friendly Messages
 *
 * EXAM NOTE: Good error handling improves User Experience (UX).
 * Instead of showing cryptic error codes, we show helpful messages.
 */
const getAuthErrorMessage = (errorCode) => {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return new Error('This email is already registered. Please login instead.');
    case 'auth/invalid-email':
      return new Error('Please enter a valid email address.');
    case 'auth/weak-password':
      return new Error('Password is too weak. Use at least 6 characters.');
    case 'auth/user-not-found':
      return new Error('No account found with this email. Please sign up.');
    case 'auth/wrong-password':
      return new Error('Incorrect password. Please try again.');
    case 'auth/too-many-requests':
      return new Error('Too many failed attempts. Please try again later.');
    case 'auth/invalid-credential':
      return new Error('Invalid email or password. Please check and try again.');
    default:
      return new Error('Something went wrong. Please try again.');
  }
};
