import type {StyleProp, ViewStyle} from 'react-native';
import {colors as colorsLight} from './colors';
import {colors as colorsDark} from './colorsDark';
import {spacing} from './spacing';
import {easing, springs, timing} from './timing';
import {typography} from './typography';
import {ElevationLevel, elevation as elevationFor, radius} from './elevation';

// This supports "light" and "dark" themes by default. If undefined, it'll use the system theme
export type ThemeContexts = 'light' | 'dark' | undefined;

// Because we have two themes, we need to define the types for each of them.
// colorsLight and colorsDark should have the same keys, but different values.
export type Colors = typeof colorsLight | typeof colorsDark;
// The spacing type needs to take into account the different spacing values for light and dark themes.
export type Spacing = typeof spacing;

// These are consistent across themes.
export type Timing = typeof timing;
export type Typography = typeof typography;
export type Easings = typeof easing;
export type Springs = typeof springs;
export type Radius = typeof radius;

// The overall Theme object should contain all of the data you need to style your app.
export interface Theme {
  colors: Colors;
  spacing: Spacing;
  typography: Typography;
  timing: Timing;
  easing: Easings;
  springs: Springs;
  radius: Radius;
  isDark: boolean;
  /**
   * Returns the platform-correct shadow for an elevation tier, already
   * bound to this theme's shadow colour and light/dark opacity scaling.
   * Call sites read as `...theme.elevation('md')`.
   */
  elevation: (level: ElevationLevel) => ViewStyle;
}

function buildTheme(themeColors: Colors, isDark: boolean): Theme {
  return {
    colors: themeColors,
    spacing,
    typography,
    timing,
    easing,
    springs,
    radius,
    isDark,
    elevation: (level: ElevationLevel) =>
      elevationFor(level, themeColors.shadow, isDark),
  };
}

// Here we define our themes.
export const lightTheme: Theme = buildTheme(colorsLight, false);
export const darkTheme: Theme = buildTheme(colorsDark, true);

/**
 * Represents a function that returns a styled component based on the provided theme.
 * @template T The type of the style.
 * @param theme The theme object.
 * @returns The styled component.
 *
 * @example
 * const $container: ThemedStyle<ViewStyle> = (theme) => ({
 *   flex: 1,
 *   backgroundColor: theme.colors.background,
 *   justifyContent: "center",
 *   alignItems: "center",
 * })
 * // Then use in a component like so:
 * const Component = () => {
 *   const { themed } = useAppTheme()
 *   return <View style={themed($container)} />
 * }
 */
export type ThemedStyle<T> = (theme: Theme) => T;
export type ThemedStyleArray<T> = (
  | ThemedStyle<T>
  | StyleProp<T>
  | (StyleProp<T> | ThemedStyle<T>)[]
)[];

// Export the theme objects with backwards compatibility for the old theme structure.
export {colorsLight as colors};
export {colorsDark};
export {spacing};

export * from './styles';
export * from './typography';
export * from './timing';
export * from './elevation';

// Export responsive utilities
export {default as dimensions} from './dimensions';
export {default as responsive} from './responsive';
export {default as responsiveStyles} from './responsiveStyles';
