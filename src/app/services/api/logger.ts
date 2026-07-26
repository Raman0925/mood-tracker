/**
 * API Logger
 * Use for debugging and monitoring API requests/responses
 */

const ENABLE_LOGGING =
  __DEV__ && process.env.NODE_ENV !== 'test' && process.env.APP_ENV !== 'test';

const formatData = (data: any): string => {
  try {
    return typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data);
  } catch {
    return 'Unable to format data';
  }
};

export const logRequest = (method: string, url: string, data?: any, headers?: any): void => {
  if (!ENABLE_LOGGING) return;

  console.group(`API Request: ${method.toUpperCase()} ${url}`);
  if (headers) console.log('Headers:', headers);
  if (data) console.log('Request Data:', formatData(data));
  console.groupEnd();
};

export const logResponse = (
  method: string,
  url: string,
  response: any,
  statusCode: number,
  time: number,
): void => {
  if (!ENABLE_LOGGING) return;

  console.group(
    `API Response: ${method.toUpperCase()} ${url} (${statusCode}) - ${time}ms`,
  );
  console.log('Response Data:', formatData(response));
  console.groupEnd();
};

export const logError = (method: string, url: string, error: any): void => {
  if (!ENABLE_LOGGING) return;

  console.group(`API Error: ${method.toUpperCase()} ${url}`);
  if (error.response) {
    console.log('Status:', error.response.status);
    console.log('Data:', formatData(error.response.data));
    console.log('Headers:', error.response.headers);
  } else if (error.request) {
    console.log('Request:', error.request);
  } else {
    console.log('Error Message:', error.message);
  }
  console.log('Error Config:', error.config);
  console.groupEnd();
};

export const logInfo = (message: string, data?: any): void => {
  if (!ENABLE_LOGGING) return;

  console.group(`API Info: ${message}`);
  if (data) console.log('Data:', formatData(data));
  console.groupEnd();
};
