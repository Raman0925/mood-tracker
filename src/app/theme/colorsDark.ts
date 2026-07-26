/** Dark-mode counterpart to Mira's dusk palette — same hues, tuned for contrast on a deep plum background. */
const palette = {
  bgBase: '#1E1A26',
  bgSurface: '#2B2438',
  inkPrimary: '#F7F5F9',
  inkMuted: '#A79FBD',
  accentPrimary: '#9B85C9',
  accentWarm: '#F0B58F',
  border: '#3A3348',

  mood1: '#A79FBD',
  mood2: '#C7B3DE',
  mood3: '#F0B58F',
  mood4: '#F6D0AC',
  mood5: '#8FC2A0',

  angry500: '#E57368',
  angryBackground: '#4A2620',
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
