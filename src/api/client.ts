import axios from 'axios';
import { storage } from '../services/storage';

const apiClient = axios.create({
  baseURL: 'https://api.freeapi.app',
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config) => {
  const tokens = await storage.getTokens();
  if (tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const tokens = await storage.getTokens();
        if (tokens?.refreshToken) {
          // Attempt to refresh token
          const response = await axios.post('https://api.freeapi.app/api/v1/users/refresh-token', {
            refreshToken: tokens.refreshToken,
          });

          const newTokens = response.data.data;
          await storage.saveTokens(newTokens);

          // Update header and retry
          originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Clear tokens and redirect to login if refresh fails
        await storage.clearTokens();
        // Here we would ideally trigger a logout in the auth store
        // But we import it carefully to avoid circular deps
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
export { apiClient };
