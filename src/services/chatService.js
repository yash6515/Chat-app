/**
 * ============================================================
 * CHAT SERVICE - Real-Time Messaging with Firestore
 * ============================================================
 *
 * EXAM TOPIC: Real-Time Database Operations + Firestore Listeners
 *
 * This service handles all chat-related database operations:
 * - Sending messages
 * - Listening for new messages in real-time
 * - Creating/getting chat rooms
 *
 * FIRESTORE DATA STRUCTURE:
 * ├── chats (collection)
 * │   ├── chatRoomId (document)
 * │   │   ├── participants: [uid1, uid2]
 * │   │   ├── lastMessage: "Hello!"
 * │   │   ├── lastMessageTime: Timestamp
 * │   │   └── messages (subcollection)
 * │   │       ├── messageId (document)
 * │   │       │   ├── text: "Hello!"
 * │   │       │   ├── senderId: "uid1"
 * │   │       │   ├── senderName: "John"
 * │   │       │   ├── createdAt: Timestamp
 * │   │       │   └── read: false
 *
 * VIVA QUESTION: "What is a Firestore listener / real-time update?"
 * ANSWER: onSnapshot() sets up a listener on a Firestore query.
 *         Whenever data changes (add/update/delete) on the server,
 *         the callback function fires automatically with the new data.
 *         This enables real-time features like live chat without polling.
 * ============================================================
 */

import {
  collection,
  doc,
  setDoc,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  getDocs,
  limit,
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Generate a Unique Chat Room ID
 *
 * For one-to-one chat, we create a unique room ID by combining
 * both user UIDs in alphabetical order. This ensures both users
 * always get the same room ID regardless of who starts the chat.
 *
 * Example: user "abc" + user "xyz" → room "abc_xyz"
 *          user "xyz" + user "abc" → room "abc_xyz" (same!)
 *
 * @param {string} uid1 - First user's UID
 * @param {string} uid2 - Second user's UID
 * @returns {string} - Unique chat room ID
 */
export const getChatRoomId = (uid1, uid2) => {
  return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
};

/**
 * Create or Get a Chat Room
 *
 * Checks if a chat room exists between two users.
 * If not, creates a new one with initial metadata.
 *
 * @param {string} currentUserId - Current logged-in user's UID
 * @param {string} otherUserId - The other user's UID
 * @returns {string} - The chat room ID
 */
export const createOrGetChatRoom = async (currentUserId, otherUserId) => {
  const chatRoomId = getChatRoomId(currentUserId, otherUserId);
  const chatRoomRef = doc(db, 'chats', chatRoomId);

  // setDoc with merge:true creates the doc if it doesn't exist,
  // or updates it if it does — preventing duplicate rooms
  await setDoc(
    chatRoomRef,
    {
      participants: [currentUserId, otherUserId],
      createdAt: serverTimestamp(),
    },
    { merge: true } // IMPORTANT: merge prevents overwriting existing data
  );

  return chatRoomId;
};

/**
 * Send a Message
 *
 * Adds a new message document to the chat room's "messages" subcollection.
 * Also updates the chat room's lastMessage for the chat list preview.
 *
 * @param {string} chatRoomId - The chat room to send to
 * @param {string} senderId - Who is sending the message
 * @param {string} senderName - Sender's display name
 * @param {string} text - The message content
 *
 * EXAM NOTE: addDoc() auto-generates a unique document ID.
 * Unlike setDoc() where you specify the ID, addDoc() creates one.
 * This is perfect for messages where we don't need a specific ID.
 */
export const sendMessage = async (chatRoomId, senderId, senderName, text) => {
  try {
    // Add the message to the subcollection
    const messagesRef = collection(db, 'chats', chatRoomId, 'messages');
    await addDoc(messagesRef, {
      text: text.trim(),
      senderId,
      senderName,
      createdAt: serverTimestamp(),
      read: false,
    });

    // Update the chat room's last message (for chat list preview)
    const chatRoomRef = doc(db, 'chats', chatRoomId);
    await updateDoc(chatRoomRef, {
      lastMessage: text.trim(),
      lastMessageTime: serverTimestamp(),
      lastMessageSender: senderId,
    });
  } catch (error) {
    throw new Error('Failed to send message. Please try again.');
  }
};

/**
 * Subscribe to Messages (Real-Time Listener)
 *
 * THIS IS THE KEY REAL-TIME FEATURE!
 *
 * onSnapshot() creates a persistent connection to Firestore.
 * Every time a message is added/modified/deleted, the callback
 * fires with the updated data — NO need to refresh or poll!
 *
 * @param {string} chatRoomId - The chat room to listen to
 * @param {function} callback - Function called when messages change
 * @returns {function} - Unsubscribe function (MUST call on cleanup!)
 *
 * EXAM NOTE: The returned unsubscribe function must be called when
 * the component unmounts (in useEffect cleanup). Otherwise, the
 * listener stays active and causes memory leaks.
 */
export const subscribeToMessages = (chatRoomId, callback) => {
  const messagesRef = collection(db, 'chats', chatRoomId, 'messages');

  // Query: get messages ordered by creation time (ascending)
  const q = query(
    messagesRef,
    orderBy('createdAt', 'asc') // 'asc' = oldest first, newest at bottom
  );

  // onSnapshot returns an unsubscribe function
  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const messages = [];
    querySnapshot.forEach((doc) => {
      messages.push({
        id: doc.id,
        ...doc.data(),
        // Convert Firestore Timestamp to JavaScript Date for display
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      });
    });
    callback(messages); // Send messages to the component
  });

  return unsubscribe; // Component must call this on unmount!
};

/**
 * Subscribe to User's Online Status
 *
 * Listens for changes to a user's online/offline status in real-time.
 *
 * @param {string} userId - The user to monitor
 * @param {function} callback - Called with the user's status data
 * @returns {function} - Unsubscribe function
 */
export const subscribeToUserStatus = (userId, callback) => {
  const userRef = doc(db, 'users', userId);

  const unsubscribe = onSnapshot(userRef, (docSnapshot) => {
    if (docSnapshot.exists()) {
      callback(docSnapshot.data());
    }
  });

  return unsubscribe;
};

/**
 * Get All Users (for the contacts/home screen)
 *
 * Fetches all registered users from Firestore.
 * In a production app, you'd add pagination here.
 *
 * @param {string} currentUserId - Current user's UID (to exclude self)
 * @returns {Array} - List of user objects
 */
export const getAllUsers = async (currentUserId) => {
  try {
    const usersRef = collection(db, 'users');
    const querySnapshot = await getDocs(usersRef);
    const users = [];

    querySnapshot.forEach((doc) => {
      // Don't include the current user in the list
      if (doc.id !== currentUserId) {
        users.push({ id: doc.id, ...doc.data() });
      }
    });

    return users;
  } catch (error) {
    throw new Error('Failed to load users. Please try again.');
  }
};

/**
 * Update Typing Status
 *
 * Sets a "typing" flag in the chat room so the other user
 * can see a typing indicator.
 *
 * @param {string} chatRoomId - The chat room
 * @param {string} userId - Who is typing
 * @param {boolean} isTyping - Whether the user is typing
 */
export const updateTypingStatus = async (chatRoomId, userId, isTyping) => {
  try {
    const chatRoomRef = doc(db, 'chats', chatRoomId);
    await updateDoc(chatRoomRef, {
      [`typing_${userId}`]: isTyping,
    });
  } catch (error) {
    // Silently fail — typing indicator is non-critical
    console.log('Typing status update failed:', error);
  }
};
