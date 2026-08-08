import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';
import { handleMockRequest } from './mockApi';

export const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request Interceptor: Attach Bearer JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Mock backend routing or live response handling
apiClient.interceptors.response.use(
  async (response) => {
    // If response returned HTML text (e.g. Vite SPA index.html fallback for /api), route to mock handler
    if (
      typeof response.data === 'string' &&
      (response.data.trim().startsWith('<!') || response.data.trim().startsWith('<html'))
    ) {
      try {
        let reqData = null;
        if (response.config.data) {
          if (typeof response.config.data === 'string') {
            try {
              reqData = JSON.parse(response.config.data);
            } catch {
              reqData = response.config.data;
            }
          } else {
            reqData = response.config.data;
          }
        }

        const mockResult = await handleMockRequest(
          response.config.method?.toUpperCase() || 'GET',
          response.config.url || '',
          reqData,
          response.config.params
        );
        return {
          ...response,
          data: mockResult,
        };
      } catch (mockError) {
        return Promise.reject(mockError);
      }
    }
    return response;
  },
  async (error) => {
    // If request failed because there is no real server running on /api,
    // fallback to our high-fidelity Mock Service Handler with delay!
    if (error.config && (!error.response || error.code === 'ERR_NETWORK' || error.response.status === 404)) {
      try {
        let reqData = null;
        if (error.config.data) {
          if (typeof error.config.data === 'string') {
            try {
              reqData = JSON.parse(error.config.data);
            } catch {
              reqData = error.config.data;
            }
          } else {
            reqData = error.config.data;
          }
        }

        const mockResult = await handleMockRequest(
          error.config.method?.toUpperCase() || 'GET',
          error.config.url || '',
          reqData,
          error.config.params
        );
        return {
          data: mockResult,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: error.config,
        };
      } catch (mockError) {
        return Promise.reject(mockError);
      }
    }
    return Promise.reject(error);
  }
);
