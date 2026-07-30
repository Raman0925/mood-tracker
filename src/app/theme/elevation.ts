import {Platform, ViewStyle} from 'react-native';

export type ElevationLevel = 'none' | 'sm' | 'md' | 'lg' | 'xl';

/**
 * Four-tier elevation scale.
 *
 * Premium UIs read as premium largely because shadows are *soft, large and
 * low-opacity* rather than tight and dark. Each tier below pairs a wide blur
 * with a small vertical offset and a tinted (not black) shadow colour, which
 * is what separates a "designed" surface from a default RN card.
 *
 * Android only exposes a single `elevation` scalar, so the tiers map onto
 * roughly equivalent Material elevations.
 */
export function elevation(
  level: ElevationLevel,
  shadowColor: string,
  isDark: boolean,
): ViewStyle {
  if (level === 'none') {
    return {};
  }

  // Shadows are near-invisible on dark backgrounds, so dark mode leans on
  // surface luminance instead and keeps only a faint ambient depth.
  const opacityScale = isDark ? 0.55 : 1;

  const tiers: Record<Exclude<ElevationLevel, 'none'>, ViewStyle> = {
    sm: Platform.select<ViewStyle>({
      ios: {
        shadowColor,
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.05 * opacityScale,
        shadowRadius: 8,
      },
      android: {elevation: 2, shadowColor},
      default: {},
    }),
    md: Platform.select<ViewStyle>({
      ios: {
        shadowColor,
        shadowOffset: {width: 0, height: 6},
        shadowOpacity: 0.08 * opacityScale,
        shadowRadius: 18,
      },
      android: {elevation: 5, shadowColor},
      default: {},
    }),
    lg: Platform.select<ViewStyle>({
      ios: {
        shadowColor,
        shadowOffset: {width: 0, height: 12},
        shadowOpacity: 0.12 * opacityScale,
        shadowRadius: 28,
      },
      android: {elevation: 10, shadowColor},
      default: {},
    }),
    xl: Platform.select<ViewStyle>({
      ios: {
        shadowColor,
        shadowOffset: {width: 0, height: 20},
        shadowOpacity: 0.16 * opacityScale,
        shadowRadius: 40,
      },
      android: {elevation: 18, shadowColor},
      default: {},
    }),
  };

  return tiers[level];
}

/**
 * Corner radii. The scale is intentionally generous — large, consistent radii
 * are one of the strongest cheap signals of a premium mobile UI.
 */
export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  xxl: 36,
  pill: 999,
} as const;

export type Radius = typeof radius;
