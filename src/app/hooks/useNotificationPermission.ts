import {useCallback, useState} from 'react';

/**
 * Stub pending a real @notifee/react-native install (see utils/notifications.ts).
 * Returns granted: false until that's wired up, so SettingsScreen can call
 * this without crashing while making the gap visible.
 */
export function useNotificationPermission() {
  const [granted, setGranted] = useState(false);

  const requestPermission = useCallback(async () => {
    console.warn(
      '[notifications] requestPermission is a stub — install @notifee/react-native to request real permission.',
    );
    setGranted(false);
    return false;
  }, []);

  return {granted, requestPermission};
}
