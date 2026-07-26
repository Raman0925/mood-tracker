// Core API exports
export {default as apiService} from './apiService';
export * from './config';
export * from './apiErrors';
export * from './logger';
export * from './axiosInstance';

// Singleton instance for direct API access
import apiService from './apiService';
export default apiService;
