/**
 * Aurora — the dark palette.
 *
 * Not an inversion. Dark mode for a reflective app is used mostly at night, so
 * the base is a desaturated deep navy rather than pure black: less retinal
 * shock, less halation around text, and it keeps the indigo identity intact.
 * Accents are lifted in luminance and dropped in saturation to hold WCAG AA
 * contrast on a dark ground without glowing.
 */
const palette = {
  bgBase: '#0E1020',
  bgElevated: '#181B31',
  bgSunken: '#0A0C18',
  bgOverlay: 'rgba(4, 6, 16, 0.62)',

  inkPrimary: '#EEF0F8',
  inkSecondary: '#B9BFD8',
  inkMuted: '#818AAB',
  inkInverse: '#0E1020',

  accentPrimary: '#8E8AE8',
  accentPrimarySoft: '#242548',
  accentPrimaryDeep: '#B4B0FF',

  accentSecondary: '#43C7C4',
  accentSecondarySoft: '#123434',

  accentTertiary: '#F2B75C',
  accentTertiarySoft: '#3A2C15',

  border: '#262A45',
  borderStrong: '#39406A',

  mood1: '#7C87AD',
  mood2: '#8F9DDC',
  mood3: '#79BAD6',
  mood4: '#54C6BE',
  mood5: '#F2B75C',

  danger: '#E28371',
  dangerSoft: '#3B1E18',
  success: '#57BF9B',
  successSoft: '#12301F',
} as const;

export const moodScale = [
  palette.mood1,
  palette.mood2,
  palette.mood3,
  palette.mood4,
  palette.mood5,
] as const;

export const gradients = {
  hero: ['#232455', '#2E3070', '#12494C'],
  primary: ['#4B47A8', '#6B67D0'],
  warm: ['#C98A34', '#E0A94F'],
  glass: ['rgba(34,38,66,0.94)', 'rgba(18,20,40,0.86)'],
  chart: ['rgba(142,138,232,0.32)', 'rgba(142,138,232,0.02)'],
} as const;

export const colors = {
  palette,

  transparent: 'rgba(0, 0, 0, 0)',

  text: palette.inkPrimary,
  textSecondary: palette.inkSecondary,
  textDim: palette.inkMuted,
  textInverse: palette.inkInverse,

  background: palette.bgBase,
  cardBackground: palette.bgElevated,
  sunken: palette.bgSunken,
  overlay: palette.bgOverlay,

  border: palette.border,
  borderStrong: palette.borderStrong,

  tint: palette.accentPrimary,
  tintSoft: palette.accentPrimarySoft,
  tintDeep: palette.accentPrimaryDeep,
  tintInactive: palette.inkMuted,

  accentSecondary: palette.accentSecondary,
  accentSecondarySoft: palette.accentSecondarySoft,
  accentWarm: palette.accentTertiary,
  accentWarmSoft: palette.accentTertiarySoft,

  moodScale,
  gradients,

  separator: palette.border,

  error: palette.danger,
  errorBackground: palette.dangerSoft,
  success: palette.success,
  successBackground: palette.successSoft,

  shadow: '#000000',

  glassStroke: 'rgba(255,255,255,0.08)',
} as const;
