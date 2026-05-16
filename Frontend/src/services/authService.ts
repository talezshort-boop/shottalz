import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from './apiClient';
import { getAuthToken, setAuthToken, removeAuthToken } from './tokenStorage';

const USER_KEY = '@short_talex_user';

export interface User {
  id: string;
  email: string;
  name: string;
  photo?: string;
  authMethod: 'google' | 'email';
}

// MongoDB connection string (for reference - actual connection happens on backend)
const MONGODB_URI = 'mongodb+srv://talezshort_db_user:rDvsbxefz1HF4uR0@cluster0.nexvefr.mongodb.net/';

// API endpoints
const API_ENDPOINTS = {
  SIGNUP: '/auth/register',
  LOGIN: '/auth/login',
  USER_PROFILE: '/auth/me',
};

export const saveUser = async (user: User, token?: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
    if (token) {
      await setAuthToken(token);
    }
  } catch (error) {
    console.error('Error saving user:', error);
    throw error;
  }
};

export const getUser = async (): Promise<User | null> => {
  try {
    const userJson = await AsyncStorage.getItem(USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
};

export { getAuthToken } from './tokenStorage';

export const logout = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(USER_KEY);
    await removeAuthToken();
  } catch (error) {
    console.error('Error logging out:', error);
    throw error;
  }
};

// Sign up with email and password - stores in MongoDB via API
export const signUpWithEmail = async (
  email: string,
  password: string,
  name: string
): Promise<User> => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.SIGNUP, {
      email,
      password,
      name,
    });

    const { token, user: backendUser } = response.data;
    const user: User = {
      id: backendUser.id,
      email: backendUser.email,
      name: backendUser.name || name,
      authMethod: 'email',
    };

    await saveUser(user, token);
    return user;
  } catch (error: any) {
    console.error('Sign up error:', error);
    
    // If API is not available, fall back to local storage (for development)
    if (error.code === 'ECONNREFUSED' || error.message?.includes('Network')) {
      console.warn('API not available, using local storage fallback');
      return signUpWithEmailLocal(email, password, name);
    }
    
    throw new Error(
      error.response?.data?.message || 
      error.message || 
      'Failed to sign up. Please try again.'
    );
  }
};

// Login with email and password - authenticates via API and gets JWT
export const loginWithEmail = async (
  email: string,
  password: string
): Promise<User> => {
  try {
    const response = await apiClient.post(API_ENDPOINTS.LOGIN, {
      email,
      password,
    });

    const { token, user: backendUser } = response.data;
    const user: User = {
      id: backendUser.id,
      email: backendUser.email,
      name: backendUser.name || backendUser.email.split('@')[0],
      authMethod: 'email',
    };

    await saveUser(user, token);
    return user;
  } catch (error: any) {
    console.error('Login error:', error);
    
    // If API is not available, fall back to local storage (for development)
    if (error.code === 'ECONNREFUSED' || error.message?.includes('Network')) {
      console.warn('API not available, using local storage fallback');
      return loginWithEmailLocal(email, password);
    }
    
    throw new Error(
      error.response?.data?.message || 
      error.message || 
      'Invalid email or password'
    );
  }
};

// Local storage fallback (for development when backend is not available)
const USERS_STORAGE_KEY = '@short_talex_users';

const signUpWithEmailLocal = async (
  email: string,
  password: string,
  name: string
): Promise<User> => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    const users: { [email: string]: { password: string; name: string } } = usersJson
      ? JSON.parse(usersJson)
      : {};

    if (users[email]) {
      throw new Error('Email already registered');
    }

    users[email] = { password, name };
    await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

    const user: User = {
      id: `email_${Date.now()}`,
      email,
      name,
      authMethod: 'email',
    };

    await saveUser(user);
    return user;
  } catch (error: any) {
    console.error('Error signing up locally:', error);
    throw error;
  }
};

const loginWithEmailLocal = async (
  email: string,
  password: string
): Promise<User> => {
  try {
    const usersJson = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    const users: { [email: string]: { password: string; name: string } } = usersJson
      ? JSON.parse(usersJson)
      : {};

    if (!users[email] || users[email].password !== password) {
      throw new Error('Invalid email or password');
    }

    const user: User = {
      id: `email_${email}`,
      email,
      name: users[email].name,
      authMethod: 'email',
    };

    await saveUser(user);
    return user;
  } catch (error: any) {
    console.error('Error logging in locally:', error);
    throw error;
  }
};

// Verify JWT token (can be used to check if token is still valid)
export const verifyToken = async (): Promise<boolean> => {
  try {
    const token = await getAuthToken();
    if (!token) {
      return false;
    }

    // Call API to verify token
    const response = await apiClient.get(API_ENDPOINTS.USER_PROFILE);
    return response.status === 200;
  } catch (error) {
    console.error('Token verification failed:', error);
    // If token is invalid, clear local storage
    await logout();
    return false;
  }
};
