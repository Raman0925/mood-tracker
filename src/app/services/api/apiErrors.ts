import {AxiosError} from 'axios';

export enum ApiErrorType {
  TIMEOUT = 'TIMEOUT',
  NETWORK_ERROR = 'NETWORK_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  BAD_REQUEST = 'BAD_REQUEST',
  UNKNOWN = 'UNKNOWN',
  CONFLICT = 'CONFLICT',
}

export interface ApiErrorResponse {
  type: ApiErrorType;
  message: string;
  status?: number;
  data?: any;
  isTemporary?: boolean;
}

export function isApiErrorResponse(error: any): error is ApiErrorResponse {
  return error && Object.values(ApiErrorType).includes(error.type);
}

/**
 * Processes API errors into a standardized format
 */
export const handleApiError = (error: AxiosError): ApiErrorResponse => {
  if (error.code === 'ECONNABORTED') {
    return {
      type: ApiErrorType.TIMEOUT,
      message: 'Request timed out, please try again',
      isTemporary: true,
    };
  }

  if (!error.response) {
    return {
      type: ApiErrorType.NETWORK_ERROR,
      message: 'Network error, please check your connection',
      isTemporary: true,
    };
  }

  const {status, data} = error.response;

  switch (status) {
    case 400:
      return {type: ApiErrorType.BAD_REQUEST, message: 'Invalid request', status, data};
    case 401:
      return {type: ApiErrorType.UNAUTHORIZED, message: 'Authentication required', status, data};
    case 403:
      return {
        type: ApiErrorType.FORBIDDEN,
        message: "You don't have permission to access this resource",
        status,
        data,
      };
    case 404:
      return {type: ApiErrorType.NOT_FOUND, message: 'Resource not found', status, data};
    case 409:
      return {type: ApiErrorType.CONFLICT, message: 'Resource conflict error', status, data};
    case 500:
    case 502:
    case 503:
    case 504:
      return {
        type: ApiErrorType.SERVER_ERROR,
        message: 'Server error, please try again later',
        status,
        data,
        isTemporary: true,
      };
    default:
      return {type: ApiErrorType.UNKNOWN, message: 'An unexpected error occurred', status, data};
  }
};
