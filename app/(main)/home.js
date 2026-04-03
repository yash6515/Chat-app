/**
 * ============================================================
 * HOME SCREEN - User List + API Integration
 * ============================================================
 *
 * EXAM TOPICS COVERED:
 * - FlatList Core Component (with optimizations)
 * - Networking / API Integration (Axios)
 * - useEffect for data fetching
 * - useCallback for performance optimization
 * - Loading states and error handling
 * - Context API consumption (useAuth)
 * - Real-time Firestore listener for user list
 *
 * WHAT THIS SCREEN DOES:
 * 1. Displays a list of all registered users
 * 2. Shows online/offline status for each user
 * 3. Fetches a "quote of the day" from an external API (networking demo)
 * 4. Tapping a user opens the chat screen
 *
 * VIVA QUESTION: "How do you optimize FlatList for large lists?"
 * ANSWER: Key optimizations include:
 *   - keyExtractor: Unique key for each item (prevents re-renders)
 *   - initialNumToRender: Only render X items initially
 *   - maxToRenderPerBatch: Render X items per batch during scroll
 *   - windowSize: Number of items kept in memory
 *   - React.memo on list items: Skip re-renders if props unchanged
 *   - getItemLayout: Skip measurement if items have fixed height
 * ============================================================
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,    // EXAM: Core Component for efficient lists
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../src/services/firebase';
import { useAuth } from '../../src/context/AuthContext';
import { fetchQuotes } from '../../src/services/apiService';
import UserCard from '../../src/components/UserCard';
import LoadingSpinner from '../../src/components/LoadingSpinner';
import DrawerMenu from '../../src/components/DrawerMenu';
import { COLORS, FONTS, SPACING, RADIUS } from '../../src/utils/constants';

export default function HomeScreen() {
  // State variables
  const [users, setUsers] = useState([]);          // List of all users
  const [quote, setQuote] = useState(null);         // Quote from API
  const [isLoading, setIsLoading] = useState(true); // Initial loading
  const [refreshing, setRefreshing] = useState(false); // Pull-to-refresh
  const [error, setError] = useState('');

  const [drawerVisible, setDrawerVisible] = useState(false);

  const { user, darkMode } = useAuth();
  const router = useRouter();

  // ============================================================
  // REAL-TIME USER LIST with Firestore onSnapshot
  //
  // This useEffect sets up a real-time listener on the "users"
  // collection. Whenever a user comes online/offline or a new
  // user signs up, the list updates automatically.
  // ============================================================
  useEffect(() => {
    if (!user) return;

    const usersRef = collection(db, 'users');

    // onSnapshot creates a real-time listener
    const unsubscribe = onSnapshot(
      usersRef,
      (snapshot) => {
        const userList = [];
        snapshot.forEach((doc) => {
          // Exclude current user from the list
          if (doc.id !== user.uid) {
            userList.push({ id: doc.id, ...doc.data() });
          }
        });
        setUsers(userList);
        setIsLoading(false);
        setError('');
      },
      (err) => {
        console.error('Error fetching users:', err);
        setError('Failed to load users. Please try again.');
        setIsLoading(false);
      }
    );

    // CLEANUP: Remove listener on unmount to prevent memory leaks
    return () => unsubscribe();
  }, [user]);

  // ============================================================
  // API INTEGRATION - Fetch Quote of the Day
  //
  // EXAM TOPIC: Networking with Axios
  //
  // This demonstrates fetching data from an external REST API.
  // We fetch a random quote to display on the home screen.
  // ============================================================
  useEffect(() => {
    loadQuote();
  }, []);

  const loadQuote = async () => {
    try {
      const quotes = await fetchQuotes();
      if (quotes && quotes.length > 0) {
        // Pick a random quote from the list
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        setQuote(randomQuote);
      }
    } catch (err) {
      console.log('Quote fetch failed:', err.message);
      // Non-critical — don't show error to user
    }
  };

  /**
   * Navigate to Chat Screen
   *
   * EXAM NOTE on useCallback:
   * This function is passed as a prop to UserCard (in FlatList).
   * useCallback ensures the same function reference is used across
   * re-renders, preventing UserCard from re-rendering unnecessarily.
   *
   * Without useCallback: New function created every render → UserCard re-renders
   * With useCallback: Same function reference reused → UserCard skips re-render
   */
  const handleUserPress = useCallback((selectedUser) => {
    router.push({
      pathname: '/(main)/chat',
      params: {
        recipientId: selectedUser.id,
        recipientName: selectedUser.name,
        recipientAvatar: selectedUser.avatar || '',
        recipientOnline: selectedUser.online ? 'true' : 'false',
      },
    });
  }, [router]);

  /**
   * Pull-to-Refresh Handler
   *
   * Refreshes both the user list (handled by listener) and the quote.
   */
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadQuote();
    setRefreshing(false);
  }, []);

  /**
   * Render Each User Item in FlatList
   *
   * EXAM NOTE: renderItem receives { item, index } from FlatList.
   * 'item' is the current data item being rendered.
   * 'index' is its position in the array.
   */
  const renderUserItem = useCallback(({ item }) => (
    <UserCard
      user={item}
      onPress={() => handleUserPress(item)}
      darkMode={darkMode}
    />
  ), [handleUserPress, darkMode]);

  /**
   * FlatList Header Component
   *
   * Shows the quote of the day and a welcome message.
   * ListHeaderComponent renders once at the top of the FlatList.
   */
  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Welcome Text */}
      <Text style={[styles.welcomeText, darkMode && styles.darkText]}>
        Hello, {user?.displayName || 'User'}! 👋
      </Text>
      <Text style={[styles.headerSubtext, darkMode && styles.darkSubText]}>
        Start a conversation with someone
      </Text>

      {/* Quote Card — demonstrates API integration */}
      {quote && (
        <View style={[styles.quoteCard, darkMode && styles.darkCard]}>
          <Text style={[styles.quoteLabel, darkMode && styles.darkSubText]}>
            ✨ Quote of the Day
          </Text>
          <Text style={[styles.quoteText, darkMode && styles.darkText]}>
            "{quote.quote}"
          </Text>
          <Text style={[styles.quoteAuthor, darkMode && styles.darkSubText]}>
            — {quote.author}
          </Text>
        </View>
      )}

      {/* Section Title */}
      <Text style={[styles.sectionTitle, darkMode && styles.darkText]}>
        Contacts ({users.length})
      </Text>
    </View>
  );

  /**
   * FlatList Empty Component
   * Shown when there are no users to display.
   */
  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>👥</Text>
      <Text style={[styles.emptyText, darkMode && styles.darkText]}>
        No users found
      </Text>
      <Text style={[styles.emptySubtext, darkMode && styles.darkSubText]}>
        Invite your friends to join ChatApp!
      </Text>
    </View>
  );

  // Show loading spinner while data is loading
  if (isLoading) {
    return <LoadingSpinner message="Loading contacts..." darkMode={darkMode} />;
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, darkMode && styles.darkSafeArea]}
      edges={['top']}
    >
      {/* Custom Header Bar */}
      <View style={[styles.appBar, darkMode && styles.darkAppBar]}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setDrawerVisible(true)}
        >
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.appTitle}>ChatApp</Text>
        <View style={styles.menuButton} />
      </View>

      {/**
       * ============================================================
       * EXAM TOPIC: FlatList Core Component + Optimizations
       *
       * FlatList is the most efficient way to render large lists.
       * Unlike ScrollView which renders ALL items, FlatList only
       * renders items currently visible on screen.
       *
       * KEY PROPS:
       * - data: The array of items to render
       * - renderItem: Function that returns the component for each item
       * - keyExtractor: Returns a unique key for each item
       * - initialNumToRender: Items to render in first batch (default 10)
       * - maxToRenderPerBatch: Items per scroll batch (default 10)
       * - windowSize: Number of screens worth of items to keep rendered
       * - ListHeaderComponent: Component at the top of the list
       * - ListEmptyComponent: Component shown when data is empty
       * - refreshControl: Pull-to-refresh control
       *
       * PERFORMANCE TIPS:
       * 1. Always provide keyExtractor with unique, stable keys
       * 2. Use React.memo on the item component
       * 3. Use useCallback for renderItem and onPress handlers
       * 4. Set initialNumToRender to a reasonable number
       * 5. Avoid inline functions in renderItem
       * ============================================================
       */}
      <FlatList
        data={users}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id}   // Unique key for each user
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyList}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        // ===== PERFORMANCE OPTIMIZATIONS =====
        initialNumToRender={10}        // Render 10 items initially
        maxToRenderPerBatch={5}        // Render 5 items per batch
        windowSize={10}                // Keep 10 screens of items in memory
        removeClippedSubviews={true}   // Unmount items scrolled off screen
        // Pull-to-refresh
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      />

      {/* Custom Drawer Menu (pure JS - Expo Go compatible) */}
      <DrawerMenu
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      />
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
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.primary,
  },
  darkAppBar: {
    backgroundColor: COLORS.primaryDark,
  },
  menuButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    fontSize: 24,
    color: COLORS.white,
  },
  appTitle: {
    fontSize: FONTS.xlarge,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerContainer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  welcomeText: {
    fontSize: FONTS.xlarge,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  darkText: {
    color: COLORS.darkText,
  },
  headerSubtext: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
  darkSubText: {
    color: COLORS.mediumGray,
  },
  quoteCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  darkCard: {
    backgroundColor: COLORS.darkCard,
  },
  quoteLabel: {
    fontSize: FONTS.small,
    color: COLORS.gray,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  quoteText: {
    fontSize: FONTS.medium,
    color: COLORS.darkGray,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  quoteAuthor: {
    fontSize: FONTS.small,
    color: COLORS.gray,
    marginTop: SPACING.sm,
    textAlign: 'right',
  },
  sectionTitle: {
    fontSize: FONTS.large,
    fontWeight: '700',
    color: COLORS.black,
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  listContent: {
    paddingBottom: SPACING.xxxl,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl * 2,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: FONTS.large,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  emptySubtext: {
    fontSize: FONTS.medium,
    color: COLORS.gray,
    marginTop: SPACING.xs,
  },
});
