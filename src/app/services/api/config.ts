import appConfig from '../../config';

/**
 * Environment-specific API configuration
 */
export const API_CONFIG = {
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
};

export const API_BASE_URL = appConfig.API_URL;

/**
 * Centralized API endpoints. Organize by feature area as the app grows.
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/token/refresh',
    LOGOUT: '/auth/logout',
  },
  USER: {
    PROFILE: '/user/profile',
  },
};
