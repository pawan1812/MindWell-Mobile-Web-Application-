import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Platform } from 'react-native';

// Use localhost for web/iOS emulator, 10.0.2.2 for Android emulator
const getBaseUrl = () => {
  const localIp = '10.163.220.26'; // Your computer's local IP address
  const port = '5000';

  // Use localhost for web, IP for mobile
  return Platform.OS === 'web'
    ? `http://localhost:${port}/api`
    : `http://${localIp}:${port}/api`;
};

console.log('API Base URL:', getBaseUrl());

const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('token');
      // In mobile, we handle navigation to login via AuthContext state
    }
    return Promise.reject(error);
  }
);

export default api;
