import axios from 'axios';
import { Platform } from 'react-native';
import { API_BASE_URL } from '../constants';

console.log('API_BASE_URL:', API_BASE_URL);

const isWeb = Platform.OS === 'web';

const getToken = async (): Promise<string | null> => {
  if (isWeb) {
    return localStorage.getItem('accessToken');
  }
  try {
    const SecureStore = await import('expo-secure-store');
    return await SecureStore.getItemAsync('accessToken');
  } catch (e) {
    console.log('SecureStore getToken error:', e);
    return null;
  }
};

const removeToken = async (): Promise<void> => {
  if (isWeb) {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    return;
  }
  try {
    const SecureStore = await import('expo-secure-store');
    await SecureStore.deleteItemAsync('accessToken');
    await SecureStore.deleteItemAsync('refreshToken');
  } catch (e) {
    console.log('SecureStore removeToken error:', e);
  }
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config) => {
  const url = `${config.baseURL ?? ''}${config.url ?? ''}`;
  console.log('REQUEST:', config.method?.toUpperCase(), url);

  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('Token attached');
  } else {
    console.log('No token found');
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    console.log('RESPONSE:', response.status, response.config.url ?? '');
    return response;
  },
  async (error) => {
    console.log('ERROR:', error.message, error.response?.status, error.config?.url ?? '');
    if (error.response?.status === 401) {
      await removeToken();
    }
    return Promise.reject(error);
  }
);

export default apiClient;