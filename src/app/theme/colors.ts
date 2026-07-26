/**
 * Mira's palette: a soft dusk range, deliberately not a generic
 * cream/near-black/traffic-light AI-default. The 1-5 mood ramp avoids a
 * red-to-green scale so a low mood day isn't rendered as "bad".
 */
const palette = {
  bgBase: '#F7F5F9',
  bgSurface: '#FFFFFF',
  inkPrimary: '#2B2438',
  inkMuted: '#8B84A0',
  accentPrimary: '#6E5A9C',
  accentWarm: '#E8A87C',
  border: '#E4DFEC',

  mood1: '#8B84A0',
  mood2: '#B79FCB',
  mood3: '#E8A87C',
  mood4: '#F2C29B',
  mood5: '#7BAE8F',

  angry500: '#C0392B',
  angryBackground: '#F6DAD3',
} as const;

export const moodScale = [
  palette.mood1,
  palette.mood2,
  palette.mood3,
  palette.mood4,
  palette.mood5,
] as const;

export const colors = {
  palette,

  transparent: 'rgba(0, 0, 0, 0)',

  text: palette.inkPrimary,
  textDim: palette.inkMuted,

  background: palette.bgBase,
  cardBackground: palette.bgSurface,

  border: palette.border,

  tint: palette.accentPrimary,
  tintInactive: palette.inkMuted,

  accentWarm: palette.accentWarm,
  moodScale,

  separator: palette.border,

  error: palette.angry500,
  errorBackground: palette.angryBackground,
} as const;
