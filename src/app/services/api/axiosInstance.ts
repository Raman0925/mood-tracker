import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosError,
} from 'axios';
import {API_CONFIG, API_BASE_URL} from './config';

let authToken: string | undefined;

/** Call after login/logout to keep the axios instance's auth header in sync. */
export function setAuthToken(token: string | undefined) {
  authToken = token;
}

export interface AxiosRequestConfigWithAuthFlags extends InternalAxiosRequestConfig {
  _retry?: boolean;
  skipAuthRefresh?: boolean;
}

const axiosInstance: AxiosInstance = axios.create({
  ...API_CONFIG,
  baseURL: API_BASE_URL,
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  response => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfigWithAuthFlags;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.skipAuthRefresh
    ) {
      originalRequest._retry = true;
      // TODO: attempt a token refresh here, then retry with:
      // return axiosInstance(originalRequest)
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
