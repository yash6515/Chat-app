/**
 * ============================================================
 * API SERVICE - Networking with Axios
 * ============================================================
 *
 * EXAM TOPIC: Networking / API Integration
 *
 * This demonstrates how to make HTTP requests to external APIs
 * using Axios. We use a free public API (DummyJSON) for demo.
 *
 * VIVA QUESTION: "What is Axios? How is it different from Fetch?"
 * ANSWER:
 * - Both are used to make HTTP requests (GET, POST, PUT, DELETE)
 * - Fetch is built into JavaScript (no install needed)
 * - Axios is a third-party library with extra features:
 *   → Automatic JSON parsing (no need for .json())
 *   → Request/response interceptors
 *   → Better error handling
 *   → Request timeout support
 *   → Request cancellation
 *
 * HTTP METHODS (for exam):
 * - GET:    Retrieve data from server
 * - POST:   Send new data to server
 * - PUT:    Update existing data on server
 * - DELETE: Remove data from server
 * ============================================================
 */

import axios from 'axios';
import { QUOTES_API } from '../utils/constants';

/**
 * Create an Axios Instance with default configuration
 *
 * EXAM NOTE: Creating an instance allows us to set default
 * headers, base URL, and timeout for all requests.
 * This avoids repeating the same config in every API call.
 */
const apiClient = axios.create({
  timeout: 10000, // 10 second timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Axios Request Interceptor
 *
 * EXAM NOTE: Interceptors run automatically before every request
 * or after every response. They're useful for:
 * - Adding auth tokens to every request
 * - Logging requests for debugging
 * - Transforming request data
 */
apiClient.interceptors.request.use(
  (config) => {
    // You could add an auth token here:
    // config.headers.Authorization = `Bearer ${token}`;
    console.log(`📡 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Axios Response Interceptor
 *
 * Runs after every response. Useful for:
 * - Handling global errors (e.g., 401 unauthorized → logout)
 * - Logging responses
 * - Transforming response data
 */
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status (4xx, 5xx)
      console.error(`❌ API Error ${error.response.status}:`, error.response.data);
    } else if (error.request) {
      // Request was made but no response (network error)
      console.error('❌ Network Error: No response received');
    } else {
      // Something went wrong setting up the request
      console.error('❌ Request Error:', error.message);
    }
    return Promise.reject(error);
  }
);

/**
 * Fetch Random Quotes from DummyJSON API
 *
 * This demonstrates a simple GET request.
 * Used on the Home Screen to show a "Quote of the Day" feature.
 *
 * @returns {Array} - Array of quote objects
 *
 * EXAM NOTE: This is an example of:
 * - Making an API call using Axios
 * - Error handling with try/catch
 * - Returning data from an async function
 */
export const fetchQuotes = async () => {
  try {
    const response = await apiClient.get(QUOTES_API);
    return response.data.quotes; // Axios auto-parses JSON
  } catch (error) {
    throw new Error('Failed to fetch quotes. Check your internet connection.');
  }
};

/**
 * Example: POST Request (for reference)
 *
 * This shows how you'd send data to a server.
 * Not used in the app but included for exam reference.
 */
export const examplePostRequest = async (data) => {
  try {
    const response = await apiClient.post('https://dummyjson.com/posts/add', {
      title: data.title,
      body: data.body,
      userId: data.userId,
    });
    return response.data;
  } catch (error) {
    throw new Error('Failed to submit data.');
  }
};

export default apiClient;
