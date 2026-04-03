/**
 * ============================================================
 * CHAT SCREEN - Real-Time Messaging
 * ============================================================
 *
 * EXAM TOPICS COVERED:
 * - Real-Time Firestore Listener (onSnapshot)
 * - FlatList with inverted layout for chat
 * - TextInput for message composition
 * - useEffect cleanup (unsubscribe from listeners)
 * - useCallback for handler optimization
 * - Animated API for send button
 * - Typing indicator (bonus feature)
 * - Auto-scroll to latest message
 *
 * THIS IS THE CORE FEATURE OF THE APP!
 *
 * VIVA QUESTION: "How does real-time chat work in your app?"
 * ANSWER:
 * 1. When chat screen opens, we subscribe to the Firestore
 *    messages subcollection using onSnapshot listener
 * 2. When user sends a message, it's written to Firestore
 * 3. Firestore detects the new document and pushes it to ALL
 *    active listeners (both sender and receiver)
 * 4. The onSnapshot callback fires with the new message data
 * 5. We update state → React re-renders → message appears
 * 6. This happens in milliseconds, creating a real-time experience
 *
 * NO POLLING NEEDED — Firestore pushes updates automatically!
 * ============================================================
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import {
  createOrGetChatRoom,
  sendMessage,
  subscribeToMessages,
  subscribeToUserStatus,
  updateTypingStatus,
} from '../../src/services/chatService';
import ChatBubble from '../../src/components/ChatBubble';
import LoadingSpinner from '../../src/components/LoadingSpinner';
import { COLORS, FONTS, SPACING, RADIUS } from '../../src/utils/constants';

export default function ChatScreen() {
  // ============================================================
  // Get route parameters (passed from Home Screen)
  //
  // EXAM NOTE: useLocalSearchParams() retrieves URL/route parameters
  // in Expo Router. This is how we pass data between screens.
  // ============================================================
  const { recipientId, recipientName, recipientAvatar, recipientOnline } =
    useLocalSearchParams();

  // State variables
  const [messages, setMessages] = useState([]);       // Chat messages
  const [newMessage, setNewMessage] = useState('');    // Current input text
  const [chatRoomId, setChatRoomId] = useState(null);  // Active chat room
  const [isLoading, setIsLoading] = useState(true);    // Loading state
  const [recipientStatus, setRecipientStatus] = useState({
    online: recipientOnline === 'true',
  });
  const [isTyping, setIsTyping] = useState(false);     // Typing indicator

  const { user, darkMode } = useAuth();
  const router = useRouter();
  const flatListRef = useRef(null);                    // FlatList reference

  // Animation for send button
  const sendBtnAnim = useRef(new Animated.Value(1)).current;

  // ============================================================
  // SETUP CHAT ROOM & MESSAGE LISTENER
  //
  // This is the most important useEffect in the app!
  // It initializes the chat and sets up real-time listening.
  //
  // FLOW:
  // 1. Create/get the chat room between two users
  // 2. Subscribe to messages in that room
  // 3. Subscribe to recipient's online status
  // 4. Clean up all listeners on unmount
  // ============================================================
  useEffect(() => {
    let messageUnsubscribe = null;
    let statusUnsubscribe = null;

    const setupChat = async () => {
      if (!user || !recipientId) return;

      try {
        // Step 1: Create or get existing chat room
        const roomId = await createOrGetChatRoom(user.uid, recipientId);
        setChatRoomId(roomId);

        // Step 2: Subscribe to messages (REAL-TIME LISTENER)
        // The callback fires every time messages change in Firestore
        messageUnsubscribe = subscribeToMessages(roomId, (newMessages) => {
          setMessages(newMessages);
          setIsLoading(false);
        });

        // Step 3: Subscribe to recipient's online status
        statusUnsubscribe = subscribeToUserStatus(recipientId, (statusData) => {
          setRecipientStatus({
            online: statusData.online || false,
            lastSeen: statusData.lastSeen,
          });
        });
      } catch (error) {
        console.error('Chat setup error:', error);
        setIsLoading(false);
      }
    };

    setupChat();

    /**
     * CLEANUP FUNCTION
     *
     * EXAM NOTE: This is CRITICAL for preventing memory leaks!
     * When the user navigates away from the chat screen, we MUST
     * unsubscribe from all Firestore listeners. Otherwise:
     * - Listeners keep running in the background
     * - They consume network bandwidth
     * - They can cause state updates on unmounted components
     * - This leads to memory leaks and potential crashes
     */
    return () => {
      if (messageUnsubscribe) messageUnsubscribe();
      if (statusUnsubscribe) statusUnsubscribe();
      // Reset typing status when leaving
      if (chatRoomId && user) {
        updateTypingStatus(chatRoomId, user.uid, false);
      }
    };
  }, [user, recipientId]);

  /**
   * Handle Sending a Message
   *
   * 1. Validates that message is not empty
   * 2. Clears input immediately (for better UX)
   * 3. Sends message to Firestore
   * 4. Firestore listener automatically updates the messages list
   */
  const handleSend = useCallback(async () => {
    if (!newMessage.trim() || !chatRoomId) return;

    const messageText = newMessage.trim();
    setNewMessage(''); // Clear input immediately

    // Animate the send button (press effect)
    Animated.sequence([
      Animated.timing(sendBtnAnim, {
        toValue: 0.7,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(sendBtnAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    try {
      await sendMessage(
        chatRoomId,
        user.uid,
        user.displayName || 'User',
        messageText
      );
      // Reset typing status
      updateTypingStatus(chatRoomId, user.uid, false);
    } catch (error) {
      console.error('Send message error:', error);
      // Restore the message if sending failed
      setNewMessage(messageText);
    }
  }, [newMessage, chatRoomId, user, sendBtnAnim]);

  /**
   * Handle Text Input Change (Typing Indicator)
   *
   * Updates the typing status in Firestore so the recipient
   * can see when the user is typing.
   */
  const handleTextChange = useCallback((text) => {
    setNewMessage(text);

    // Update typing status
    if (chatRoomId && user) {
      if (text.length > 0 && !isTyping) {
        setIsTyping(true);
        updateTypingStatus(chatRoomId, user.uid, true);
      } else if (text.length === 0 && isTyping) {
        setIsTyping(false);
        updateTypingStatus(chatRoomId, user.uid, false);
      }
    }
  }, [chatRoomId, user, isTyping]);

  /**
   * Render Each Message Bubble
   *
   * Uses useCallback to prevent recreating this function on every render.
   */
  const renderMessage = useCallback(({ item }) => (
    <ChatBubble
      message={item}
      isOwnMessage={item.senderId === user?.uid}
      darkMode={darkMode}
    />
  ), [user?.uid, darkMode]);

  /**
   * FlatList Key Extractor
   *
   * EXAM NOTE: keyExtractor provides a unique key for each list item.
   * React uses these keys to:
   * - Track which items changed, were added, or removed
   * - Efficiently update only the items that changed
   * - Maintain scroll position during updates
   *
   * IMPORTANT: Keys must be unique and stable (don't use index!)
   */
  const keyExtractor = useCallback((item) => item.id, []);

  // Show loading while setting up the chat
  if (isLoading) {
    return <LoadingSpinner message="Loading chat..." darkMode={darkMode} />;
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, darkMode && styles.darkSafeArea]}
      edges={['top', 'bottom']}
    >
      {/* Custom Chat Header */}
      <View style={[styles.header, darkMode && styles.darkHeader]}>
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>

        {/* Recipient Info */}
        <View style={styles.headerInfo}>
          <Text style={styles.headerName} numberOfLines={1}>
            {recipientName || 'User'}
          </Text>
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusDotSmall,
                {
                  backgroundColor: recipientStatus.online
                    ? COLORS.online
                    : COLORS.gray,
                },
              ]}
            />
            <Text style={styles.headerStatus}>
              {recipientStatus.online ? 'Online' : 'Offline'}
            </Text>
          </View>
        </View>
      </View>

      {/* Messages Area */}
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {/**
         * EXAM TOPIC: FlatList for Chat Messages
         *
         * inverted={true} flips the FlatList upside down, so:
         * - New messages appear at the bottom (natural chat behavior)
         * - The list auto-scrolls to the latest message
         * - We reverse the data so newest items are at index 0
         *
         * This is the standard pattern for chat implementations.
         */}
        <FlatList
          ref={flatListRef}
          data={[...messages].reverse()} // Reverse for inverted list
          renderItem={renderMessage}
          keyExtractor={keyExtractor}
          inverted={true} // IMPORTANT: Flip for chat layout
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          // Performance optimizations
          initialNumToRender={20}
          maxToRenderPerBatch={10}
          windowSize={15}
          removeClippedSubviews={Platform.OS === 'android'}
          // Empty state
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Text style={[styles.emptyChatText, darkMode && styles.darkSubText]}>
                No messages yet. Say hello! 👋
              </Text>
            </View>
          }
        />

        {/* Message Input Area */}
        <View style={[styles.inputContainer, darkMode && styles.darkInputContainer]}>
          <TextInput
            style={[styles.messageInput, darkMode && styles.darkMessageInput]}
            placeholder="Type a message..."
            placeholderTextColor={darkMode ? COLORS.mediumGray : COLORS.gray}
            value={newMessage}
            onChangeText={handleTextChange}
            multiline
            maxLength={1000}
          />

          {/* Animated Send Button */}
          <Animated.View style={{ transform: [{ scale: sendBtnAnim }] }}>
            <TouchableOpacity
              style={[
                styles.sendButton,
                !newMessage.trim() && styles.sendButtonDisabled,
              ]}
              onPress={handleSend}
              disabled={!newMessage.trim()}
              activeOpacity={0.7}
            >
              <Text style={styles.sendIcon}>➤</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary,
  },
  darkHeader: {
    backgroundColor: COLORS.primaryDark,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  headerInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  headerName: {
    fontSize: FONTS.large,
    fontWeight: '700',
    color: COLORS.white,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statusDotSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  headerStatus: {
    fontSize: FONTS.small,
    color: 'rgba(255,255,255,0.8)',
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    paddingVertical: SPACING.md,
  },
  emptyChat: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxxl * 3,
    // inverted FlatList flips this, so it appears in the center
    transform: [{ scaleY: -1 }],
  },
  emptyChatText: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
  },
  darkSubText: {
    color: COLORS.mediumGray,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.mediumGray,
  },
  darkInputContainer: {
    backgroundColor: COLORS.darkCard,
    borderTopColor: COLORS.darkInputBg,
  },
  messageInput: {
    flex: 1,
    backgroundColor: COLORS.inputBackground,
    borderRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    fontSize: FONTS.regular,
    maxHeight: 100,
    color: COLORS.black,
  },
  darkMessageInput: {
    backgroundColor: COLORS.darkInputBg,
    color: COLORS.darkText,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SPACING.sm,
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.primaryLight,
  },
  sendIcon: {
    fontSize: 20,
    color: COLORS.white,
  },
});
