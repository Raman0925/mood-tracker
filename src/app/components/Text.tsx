import {TOptions} from 'i18next';
import {
  StyleProp,
  Text as RNText,
  TextProps as RNTextProps,
  TextStyle,
  Platform,
} from 'react-native';
import {isRTL, translate, TxKeyPath} from '../i18n';
import type {ThemedStyle, ThemedStyleArray} from '../theme';
import {useAppTheme} from '../utils/useAppTheme';
import {typography, typeScale} from '../theme/typography';
import {ReactNode} from 'react';

type Sizes = keyof typeof $sizeStyles;
type Weights = 'normal' | 'medium' | 'semibold' | 'bold';
type Presets =
  | 'default'
  | 'bold'
  | 'display'
  | 'heading'
  | 'subheading'
  | 'title'
  | 'body'
  | 'caption'
  | 'overline'
  | 'metric'
  | 'formLabel'
  | 'formHelper';

export interface TextProps extends RNTextProps {
  /** Text which is looked up via i18n. */
  tx?: TxKeyPath;
  /** The text to display if not using `tx` or nested components. */
  text?: string;
  /** Optional options to pass to i18n. Useful for interpolation as well as
   * explicitly setting locale or translation fallbacks. */
  txOptions?: TOptions;
  /** An optional style override useful for padding & margin. */
  style?: StyleProp<TextStyle>;
  /** One of the different types of text presets. */
  preset?: Presets;
  /** Text weight modifier. */
  weight?: Weights;
  /** Text size modifier. */
  size?: Sizes;
  /** Renders in the muted ink colour. Saves a style override at most call sites. */
  dim?: boolean;
  /** Children components. */
  children?: ReactNode;
}

/**
 * For your text displaying needs. This component is a themed wrapper
 * over the built-in React Native `Text`.
 */
export function Text(props: TextProps) {
  const {
    weight,
    size,
    dim,
    tx,
    txOptions,
    text,
    children,
    style: $styleOverride,
    ...rest
  } = props;
  const {themed} = useAppTheme();

  const i18nText = tx && translate(tx, txOptions);
  const content = i18nText || text || children;

  const preset: Presets = props.preset ?? 'default';
  const $styles: StyleProp<TextStyle> = [
    $rtlStyle,
    themed($presets[preset]),
    weight && $fontWeightStyles[weight],
    size && $sizeStyles[size],
    dim && themed($dim),
    $styleOverride,
  ];

  return (
    <RNText {...rest} style={$styles}>
      {content}
    </RNText>
  );
}

/**
 * Sizes map onto the shared type scale rather than raw numbers, so tracking
 * and line-height stay coupled to font size. Legacy `xs`–`xxl` aliases are
 * kept so existing call sites keep compiling.
 */
const $sizeStyles = {
  display: typeScale.display satisfies TextStyle,
  h1: typeScale.h1 satisfies TextStyle,
  h2: typeScale.h2 satisfies TextStyle,
  h3: typeScale.h3 satisfies TextStyle,
  bodyLg: typeScale.bodyLg satisfies TextStyle,
  body: typeScale.body satisfies TextStyle,
  caption: typeScale.caption satisfies TextStyle,
  micro: typeScale.micro satisfies TextStyle,

  // Legacy aliases.
  xxl: typeScale.display satisfies TextStyle,
  xl: typeScale.h2 satisfies TextStyle,
  lg: typeScale.h3 satisfies TextStyle,
  md: typeScale.bodyLg satisfies TextStyle,
  sm: typeScale.body satisfies TextStyle,
  xs: typeScale.caption satisfies TextStyle,
  xxs: typeScale.micro satisfies TextStyle,
};

const $fontWeightStyles: Record<Weights, TextStyle> = {
  normal: {
    fontFamily: typography.primary.normal,
    fontWeight: '400',
  },
  medium: {
    fontFamily: typography.primary.medium,
    fontWeight: '500',
  },
  semibold: {
    fontFamily: typography.primary.semibold,
    fontWeight: '600',
  },
  bold: {
    fontFamily: typography.primary.bold,
    fontWeight: Platform.OS === 'ios' ? '700' : 'bold',
  },
};

const $baseStyle: ThemedStyle<TextStyle> = theme => ({
  ...$sizeStyles.body,
  ...$fontWeightStyles.normal,
  color: theme.colors.text,
});

const $dim: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
});

const $presets: Record<Presets, ThemedStyleArray<TextStyle>> = {
  default: [$baseStyle],
  bold: [$baseStyle, {...$fontWeightStyles.bold}],
  display: [$baseStyle, {...$sizeStyles.display, ...$fontWeightStyles.bold}],
  heading: [$baseStyle, {...$sizeStyles.h1, ...$fontWeightStyles.bold}],
  subheading: [$baseStyle, {...$sizeStyles.h3, ...$fontWeightStyles.semibold}],
  title: [$baseStyle, {...$sizeStyles.h2, ...$fontWeightStyles.semibold}],
  body: [$baseStyle, {...$sizeStyles.bodyLg}],
  caption: [
    $baseStyle,
    {...$sizeStyles.caption},
    theme => ({color: theme.colors.textDim}),
  ],
  /**
   * Uppercase micro-label used above sections. Letter-spaced wide because
   * all-caps text at 11pt is unreadable at default tracking.
   */
  overline: [
    $baseStyle,
    {...$sizeStyles.micro, ...$fontWeightStyles.semibold, letterSpacing: 1.2},
    theme => ({color: theme.colors.textDim, textTransform: 'uppercase'}),
  ],
  metric: [$baseStyle, {...typeScale.metric, ...$fontWeightStyles.bold}],
  formLabel: [
    $baseStyle,
    {...$sizeStyles.caption, ...$fontWeightStyles.semibold},
    theme => ({color: theme.colors.textSecondary}),
  ],
  formHelper: [
    $baseStyle,
    {...$sizeStyles.caption},
    theme => ({color: theme.colors.textDim}),
  ],
};
const $rtlStyle: TextStyle = isRTL ? {writingDirection: 'rtl'} : {};
