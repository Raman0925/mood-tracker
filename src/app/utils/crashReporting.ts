/**
 * If you're using Sentry: https://docs.sentry.io/platforms/react-native/
 * If you're using Crashlytics: https://rnfirebase.io/crashlytics/usage
 * If you're using Bugsnag: https://docs.bugsnag.com/platforms/react-native/
 *
 * This is where you put your crash reporting service initialization code,
 * called from `./app/app.tsx`.
 */
export const initCrashReporting = () => {
  // Sentry.init({ dsn: 'YOUR DSN HERE' })
};

/**
 * Error classifications used to sort errors on error reporting services.
 */
export enum ErrorType {
  /** An error that would normally cause a red screen in dev and force a restart. */
  FATAL = 'Fatal',
  /** An error caught by try/catch and reported manually. */
  HANDLED = 'Handled',
}

/**
 * Manually report a handled error.
 */
export const reportCrash = (error: Error, type: ErrorType = ErrorType.FATAL) => {
  if (__DEV__) {
    console.error(error.message || 'Unknown', type);
  } else {
    // Sentry.captureException(error)
    // crashlytics().recordError(error)
  }
};
