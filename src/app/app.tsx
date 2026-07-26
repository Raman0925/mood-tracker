import {initI18n} from './i18n';
import './utils/ignoreWarnings';
import {useEffect, useState} from 'react';
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import {AppNavigator} from './navigators';
import Toast from 'react-native-toast-message';
import {toastStore} from './models/ToastStore';
import {userStore} from './models/UserStore';
import {observer} from 'mobx-react-lite';
import {loadDateFnsLocale} from './utils/formatDate';

/**
 * The root component of our app.
 */
const ToastHandler = observer(() => {
  if (toastStore.toast) {
    Toast.show({
      type: toastStore.toast.type,
      text1: toastStore.toast.message,
      text2: toastStore.toast.description,
      visibilityTime: toastStore.toast.duration,
      onHide: () => {
        toastStore.clearMessage();
      },
      position: 'bottom',
    });
  }
  return null;
});

export function App() {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await initI18n();
        loadDateFnsLocale();
        await userStore.restoreSession();
      } finally {
        setIsInitialized(true);
      }
    };

    initializeApp();
  }, []);

  if (!isInitialized) {
    return null;
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <AppNavigator />
      <ToastHandler />
      <Toast />
    </SafeAreaProvider>
  );
}
