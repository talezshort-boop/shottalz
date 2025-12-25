import axios from 'axios';
import { getAuthToken } from './authService';
import { Platform } from 'react-native';

// Base API URL - Update this to your backend API endpoint
// IMPORTANT: If testing on a physical device or Android emulator, replace 'localhost' with your computer's IP address
// To find your IP: Windows (ipconfig) or Mac/Linux (ifconfig), look for IPv4 address
// Example: http://192.168.1.100:3000/api
// For iOS Simulator, localhost works fine
// For Android Emulator, use 10.0.2.2 instead of localhost

// Get the correct localhost address based on platform
const getLocalhostAddress = () => {
  if (Platform.OS === 'android') {
    // Android emulator uses 10.0.2.2 to access host machine's localhost
    return 'http://10.0.2.2:3000/api';
  }
  // iOS Simulator and web can use localhost
  return 'http://localhost:3000/api';
};

const API_BASE_URL = __DEV__ 
  ? getLocalhostAddress() // Development - automatically handles platform differences
  : 'https://your-api-domain.com/api'; // Production - update with your deployed backend URL

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
apiClient.interceptors.request.use(
  async (config) => {
    const token = await getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;
