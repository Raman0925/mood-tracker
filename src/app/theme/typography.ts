import {Platform, TextStyle} from 'react-native';

/**
 * These are the fonts used by the app. Swap the `Platform.select` values
 * for your own custom font family names once you've added the font files
 * to `src/assets/fonts` and linked them via `react-native.config.js`.
 */
const fonts = {
  primary: {
    normal: Platform.select({ios: 'System', android: 'sans-serif'}),
    medium: Platform.select({ios: 'System', android: 'sans-serif-medium'}),
    semibold: Platform.select({ios: 'System', android: 'sans-serif-medium'}),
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

/**
 * A type scale on a ~1.22 ratio, with negative tracking on the display sizes.
 *
 * Tight letter-spacing at large sizes is the single most effective typographic
 * cue for "premium" — default tracking on a 34pt system font looks like an
 * unstyled prototype. Body copy keeps neutral tracking for legibility, and
 * micro labels open up further because small text needs air.
 */
export const typeScale = {
  display: {fontSize: 40, lineHeight: 46, letterSpacing: -1.1},
  h1: {fontSize: 32, lineHeight: 38, letterSpacing: -0.8},
  h2: {fontSize: 26, lineHeight: 32, letterSpacing: -0.5},
  h3: {fontSize: 21, lineHeight: 28, letterSpacing: -0.3},
  bodyLg: {fontSize: 17, lineHeight: 26, letterSpacing: -0.1},
  body: {fontSize: 15, lineHeight: 23, letterSpacing: 0},
  caption: {fontSize: 13, lineHeight: 19, letterSpacing: 0.1},
  micro: {fontSize: 11, lineHeight: 15, letterSpacing: 0.6},
  /** Numerals in stat cards — tabular so digits don't jitter as values change. */
  metric: {
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
} as const;

export const typography = {
  ...fonts,
  scale: typeScale,
  secondary: Platform.select({
    ios: fonts.helveticaNeue,
    android: fonts.sansSerif,
  }),
  code: Platform.select({ios: fonts.courier, android: fonts.monospace}),
};
