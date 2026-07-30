import {useEffect, useState} from 'react';
import {AccessibilityInfo} from 'react-native';

/**
 * Tracks the OS "Reduce Motion" preference and keeps it live.
 *
 * Every animated component in the app reads this and collapses to a duration
 * of 0 when it's on. Motion-sensitive users get vestibular symptoms from
 * exactly the kind of spring and parallax work this redesign leans on, so
 * honouring the flag is a requirement, not a nicety.
 */
export function useReduceMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;

    AccessibilityInfo.isReduceMotionEnabled?.()
      .then(enabled => {
        if (mounted) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      enabled => {
        if (mounted) {
          setReduceMotion(enabled);
        }
      },
    );

    return () => {
      mounted = false;
      subscription?.remove?.();
    };
  }, []);

  return reduceMotion;
}
