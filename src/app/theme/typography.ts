import {Platform} from 'react-native';

/**
 * These are the fonts used by the app. Swap the `Platform.select` values
 * for your own custom font family names once you've added the font files
 * to `src/assets/fonts` and linked them via `react-native.config.js`.
 */
const fonts = {
  primary: {
    normal: Platform.select({ios: 'System', android: 'sans-serif'}),
    medium: Platform.select({ios: 'System', android: 'sans-serif-medium'}),
    bold: Platform.select({ios: 'System', android: 'sans-serif-medium'}),
  },
  helveticaNeue: {
    // iOS only font.
    thin: 'HelveticaNeue-Thin',
    light: 'HelveticaNeue-Light',
    normal: 'Helvetica Neue',
    medium: 'HelveticaNeue-Medium',
  },
  courier: {
    // iOS only font.
    normal: 'Courier',
  },
  sansSerif: {
    // Android only font.
    thin: 'sans-serif-thin',
    light: 'sans-serif-light',
    normal: 'sans-serif',
    medium: 'sans-serif-medium',
  },
  monospace: {
    // Android only font.
    normal: 'monospace',
  },
};

export const typography = {
  ...fonts,
  secondary: Platform.select({
    ios: fonts.helveticaNeue,
    android: fonts.sansSerif,
  }),
  code: Platform.select({ios: fonts.courier, android: fonts.monospace}),
};
