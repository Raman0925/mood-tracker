import {createContext, useCallback, useContext, useMemo, useState} from 'react';
import {ColorSchemeName, StyleProp, useColorScheme} from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  useTheme as useNavTheme,
} from '@react-navigation/native';
import {
  type Theme,
  type ThemeContexts,
  type ThemedStyle,
  type ThemedStyleArray,
  lightTheme,
  darkTheme,
} from '../theme';

type ThemeContextType = {
  themeScheme: ThemeContexts | ColorSchemeName;
  /**
   * The user's explicit choice, or `undefined` when they're following the
   * system. Kept separate from `themeScheme` (which is always resolved to a
   * concrete light/dark value) so a settings UI can tell "System" apart from
   * "Light" on a device that happens to be in light mode.
   */
  themeOverride: ThemeContexts;
  setThemeContextOverride: (newTheme: ThemeContexts) => void;
};

// create a React context and provider for the current theme
export const ThemeContext = createContext<ThemeContextType>({
  themeScheme: undefined, // default to the system theme
  themeOverride: undefined,
  setThemeContextOverride: (_newTheme: ThemeContexts) => {
    console.error(
      'Tried to call setThemeContextOverride before the ThemeProvider was initialized',
    );
  },
});

const themeContextToTheme = (themeContext: ThemeContexts): Theme =>
  themeContext === 'dark' ? darkTheme : lightTheme;

export const useThemeProvider = (initialTheme: ThemeContexts = undefined) => {
  const colorScheme = useColorScheme();
  const [overrideTheme, setTheme] = useState<ThemeContexts>(initialTheme);

  const setThemeContextOverride = useCallback((newTheme: ThemeContexts) => {
    setTheme(newTheme);
  }, []);

  const themeScheme = overrideTheme || colorScheme || 'light';
  const isDark = themeScheme === 'dark';
  const appTheme = isDark ? darkTheme : lightTheme;

  // react-navigation paints the window behind screens during transitions, so
  // its palette has to match ours or every push flashes the wrong background.
  const navigationTheme = useMemo(
    () => ({
      ...(isDark ? DarkTheme : DefaultTheme),
      colors: {
        ...(isDark ? DarkTheme : DefaultTheme).colors,
        primary: appTheme.colors.tint,
        background: appTheme.colors.background,
        card: appTheme.colors.cardBackground,
        text: appTheme.colors.text,
        border: appTheme.colors.border,
      },
    }),
    [isDark, appTheme],
  );

  return {
    themeScheme,
    themeOverride: overrideTheme,
    navigationTheme,
    setThemeContextOverride,
    ThemeProvider: ThemeContext.Provider,
  };
};

export interface UseAppThemeValue {
  // The theme object from react-navigation
  navTheme: typeof DefaultTheme;
  // A function to set the theme context override (for switching modes)
  setThemeContextOverride: (newTheme: ThemeContexts) => void;
  // The current theme object
  theme: Theme;
  // The current theme context "light" | "dark"
  themeContext: ThemeContexts;
  // The user's explicit choice, or undefined when following the system.
  themeOverride: ThemeContexts;
  // A function to apply the theme to a style object.
  themed: <T>(
    styleOrStyleFn: ThemedStyle<T> | StyleProp<T> | ThemedStyleArray<T>,
  ) => T;
}

/**
 * Custom hook that provides the app theme and utility functions for theming.
 *
 * @returns {UseAppThemeValue} An object containing various theming values and utilities.
 * @throws {Error} If used outside of a ThemeProvider.
 */
export const useAppTheme = (): UseAppThemeValue => {
  const navTheme = useNavTheme();
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  const {
    themeScheme: overrideTheme,
    themeOverride,
    setThemeContextOverride,
  } = context;

  const themeContext = useMemo(
    () => overrideTheme || (navTheme.dark ? 'dark' : 'light'),
    [overrideTheme, navTheme],
  );

  const themeVariant: Theme = useMemo(
    () => themeContextToTheme(themeContext as ThemeContexts),
    [themeContext],
  );

  const themed = useCallback(
    <T>(
      styleOrStyleFn: ThemedStyle<T> | StyleProp<T> | ThemedStyleArray<T>,
    ) => {
      const flatStyles = [styleOrStyleFn].flat(3);
      const stylesArray = flatStyles.map(f => {
        if (typeof f === 'function') {
          return (f as ThemedStyle<T>)(themeVariant);
        } else {
          return f;
        }
      });

      // Flatten the array of styles into a single object
      return Object.assign({}, ...stylesArray) as T;
    },
    [themeVariant],
  );

  return {
    navTheme,
    setThemeContextOverride,
    theme: themeVariant,
    themeContext: themeContext as ThemeContexts,
    themeOverride,
    themed,
  };
};
