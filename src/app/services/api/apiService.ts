import axios, {AxiosRequestConfig, AxiosResponse} from 'axios';
import axiosInstance from './axiosInstance';
import {handleApiError} from './apiErrors';
import {logRequest, logResponse, logError} from './logger';

class ApiService {
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    logRequest('GET', url, null, config?.headers);
    const startTime = Date.now();

    try {
      const response: AxiosResponse<T> = await axiosInstance.get(url, config);
      logResponse('GET', url, response.data, response.status, Date.now() - startTime);
      return response.data;
    } catch (error) {
      logError('GET', url, error);
      if (axios.isAxiosError(error)) throw handleApiError(error);
      throw error;
    }
  }

  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    logRequest('POST', url, data, config?.headers);
    const startTime = Date.now();

    try {
      const response: AxiosResponse<T> = await axiosInstance.post(url, data, config);
      logResponse('POST', url, response.data, response.status, Date.now() - startTime);
      return response.data;
    } catch (error) {
      logError('POST', url, error);
      if (axios.isAxiosError(error)) throw handleApiError(error);
      throw error;
    }
  }

  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    logRequest('PUT', url, data, config?.headers);
    const startTime = Date.now();

    try {
      const response: AxiosResponse<T> = await axiosInstance.put(url, data, config);
      logResponse('PUT', url, response.data, response.status, Date.now() - startTime);
      return response.data;
    } catch (error) {
      logError('PUT', url, error);
      if (axios.isAxiosError(error)) throw handleApiError(error);
      throw error;
    }
  }

  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    logRequest('DELETE', url, null, config?.headers);
    const startTime = Date.now();

    try {
      const response: AxiosResponse<T> = await axiosInstance.delete(url, config);
      logResponse('DELETE', url, response.data, response.status, Date.now() - startTime);
      return response.data;
    } catch (error) {
      logError('DELETE', url, error);
      if (axios.isAxiosError(error)) throw handleApiError(error);
      throw error;
    }
  }

  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    logRequest('PATCH', url, data, config?.headers);
    const startTime = Date.now();

    try {
      const response: AxiosResponse<T> = await axiosInstance.patch(url, data, config);
      logResponse('PATCH', url, response.data, response.status, Date.now() - startTime);
      return response.data;
    } catch (error) {
      logError('PATCH', url, error);
      if (axios.isAxiosError(error)) throw handleApiError(error);
      throw error;
    }
  }

  async upload<T = any>(
    url: string,
    formData: FormData,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const uploadConfig = {
      ...config,
      headers: {...config?.headers, 'Content-Type': 'multipart/form-data'},
    };

    logRequest('POST', url, '[FormData]', uploadConfig.headers);
    const startTime = Date.now();

    try {
      const response: AxiosResponse<T> = await axiosInstance.post(url, formData, uploadConfig);
      logResponse('POST', url, response.data, response.status, Date.now() - startTime);
      return response.data;
    } catch (error) {
      logError('POST', url, error);
      if (axios.isAxiosError(error)) throw handleApiError(error);
      throw error;
    }
  }
}

// Singleton instance
const apiService = new ApiService();

export default apiService;
