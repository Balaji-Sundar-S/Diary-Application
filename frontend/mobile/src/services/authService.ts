import apiClient from './apiClient';
import { LoginRequest, RegisterRequest, User } from '../types';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

const storage = {
  async set(key: string, value: string): Promise<void> {
    if (isWeb) {
      localStorage.setItem(key, value);
    } else {
      try {
        const SecureStore = await import('expo-secure-store');
        await SecureStore.setItemAsync(key, value);
      } catch (e) {
        console.log('SecureStore set error:', e);
      }
    }
  },

  async get(key: string): Promise<string | null> {
    if (isWeb) {
      return localStorage.getItem(key);
    } else {
      try {
        const SecureStore = await import('expo-secure-store');
        return await SecureStore.getItemAsync(key);
      } catch (e) {
        console.log('SecureStore get error:', e);
        return null;
      }
    }
  },

  async remove(key: string): Promise<void> {
    if (isWeb) {
      localStorage.removeItem(key);
    } else {
      try {
        const SecureStore = await import('expo-secure-store');
        await SecureStore.deleteItemAsync(key);
      } catch (e) {
        console.log('SecureStore remove error:', e);
      }
    }
  }
};

export const authService = {
  async register(data: RegisterRequest): Promise<void> {
    await apiClient.post('/auth/register', data);
  },

  async login(data: LoginRequest): Promise<User> {
    const response = await apiClient.post('/auth/login', data);
    const user: User = response.data;
    await storage.set('accessToken', user.accessToken);
    await storage.set('refreshToken', user.refreshToken);
    return user;
  },

  async logout(): Promise<void> {
    await storage.remove('accessToken');
    await storage.remove('refreshToken');
  },

  async getStoredToken(): Promise<string | null> {
    return await storage.get('accessToken');
  },
};