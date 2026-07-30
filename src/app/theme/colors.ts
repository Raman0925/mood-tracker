/**
 * Aurora — the light palette.
 *
 * Built on colour psychology rather than decoration:
 *
 * - Deep indigo (`accentPrimary`) is the app's anchor. Blue-violet hues lower
 *   arousal and read as trustworthy and clinical-but-warm; it's the standard
 *   base for reflective/therapeutic products for a reason.
 * - Teal (`accentSecondary`) signals restoration and balance. It carries
 *   "progress" without borrowing the achievement-green of fitness apps.
 * - Amber (`accentTertiary`) is the only warm, high-salience colour in the
 *   system, so it's reserved for streaks and moments of earned encouragement.
 *
 * The 1–5 mood ramp deliberately avoids red→green. A low-mood day is rendered
 * in a cool, quiet slate — never as "bad" or as an error state. The ramp moves
 * along temperature and luminance (cool/dim → warm/bright) instead of along a
 * good/bad axis, so users read intensity, not judgement.
 */
const palette = {
  // Surfaces — four elevation tiers so cards can stack without borders.
  bgBase: '#F4F6FB',
  bgElevated: '#FFFFFF',
  bgSunken: '#EBEEF6',
  bgOverlay: 'rgba(23, 27, 51, 0.42)',

  // Ink
  inkPrimary: '#171B33',
  inkSecondary: '#414868',
  inkMuted: '#7B819E',
  inkInverse: '#FFFFFF',

  // Brand accents
  accentPrimary: '#3D3A8C',
  accentPrimarySoft: '#E7E6F7',
  accentPrimaryDeep: '#282560',

  accentSecondary: '#1F8A8C',
  accentSecondarySoft: '#DCF1F1',

  accentTertiary: '#E8A33D',
  accentTertiarySoft: '#FCEEDA',

  // Hairlines
  border: '#E1E5F0',
  borderStrong: '#CBD2E4',

  // Mood ramp: cool/quiet -> warm/bright. No red, no green-as-reward.
  mood1: '#5C6789',
  mood2: '#6D7BB8',
  mood3: '#5E9AB5',
  mood4: '#3FA6A0',
  mood5: '#E8A33D',

  // Semantic
  danger: '#C0563F',
  dangerSoft: '#F8E3DE',
  success: '#2E8B6F',
  successSoft: '#DDF0E8',
} as const;

export const moodScale = [
  palette.mood1,
  palette.mood2,
  palette.mood3,
  palette.mood4,
  palette.mood5,
] as const;

/** Multi-stop gradients used by GradientView and the premium surfaces. */
export const gradients = {
  /** Hero header wash behind greetings and headings. */
  hero: ['#3D3A8C', '#4E5BB0', '#1F8A8C'],
  /** Primary CTA fill. */
  primary: ['#3D3A8C', '#4E5BB0'],
  /** Streak / celebration fill. */
  warm: ['#E8A33D', '#DE8B4C'],
  /** Low-contrast sheen that reads as glass on light surfaces. */
  glass: ['rgba(255,255,255,0.94)', 'rgba(244,246,251,0.78)'],
  /** Area fill under the trend line. */
  chart: ['rgba(61,58,140,0.26)', 'rgba(61,58,140,0.02)'],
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

  /** Shadow colour — tinted rather than pure black, which reads cheap. */
  shadow: '#171B33',

  /** Hairline used on glass surfaces to catch the light. */
  glassStroke: 'rgba(255,255,255,0.65)',
} as const;
