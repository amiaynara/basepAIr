import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type { ApiError } from '../types/common';

const apiClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Request: attach auth token when available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response: normalize errors
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    const apiError: ApiError = {
      message: error.response?.data?.detail || error.message || 'An error occurred',
      status: error.response?.status || 0,
      detail: JSON.stringify(error.response?.data),
    };
    return Promise.reject(apiError);
  }
);

export default apiClient;
