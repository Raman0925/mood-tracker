import {ReactNode} from 'react';
import {
  ActivityIndicator,
  StyleProp,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {Text} from '../Text';
import {AnimatedPressable, AnimatedPressableProps} from './AnimatedPressable';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps
  extends Omit<AnimatedPressableProps, 'style' | 'children'> {
  label?: string;
  children?: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  /** Fills the available width. Primary CTAs usually should. */
  fullWidth?: boolean;
  /** Rendered before the label. */
  leading?: ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/**
 * The action primitive.
 *
 * The primary variant is gradient-filled and shadowed rather than a flat
 * block of brand colour — on a light ground, a flat fill reads as a web
 * button, while a two-stop gradient with a coloured shadow beneath it reads
 * as a raised physical control. Secondary and ghost stay deliberately quiet
 * so a screen never has two competing calls to action.
 */
export function Button(props: ButtonProps) {
  const {
    label,
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    fullWidth = false,
    leading,
    style: $styleOverride,
    textStyle: $textStyleOverride,
    ...rest
  } = props;
  const {themed, theme} = useAppTheme();
  const isDisabled = disabled || loading;

  const content = loading ? (
    <ActivityIndicator
      color={
        variant === 'primary' ? theme.colors.textInverse : theme.colors.tint
      }
    />
  ) : (
    <>
      {leading}
      <Text
        text={label}
        weight="semibold"
        size={size === 'lg' ? 'bodyLg' : 'body'}
        style={[themed($textVariants[variant]), $textStyleOverride]}>
        {children}
      </Text>
    </>
  );

  const shellStyle = [
    themed($base),
    themed($sizes[size]),
    fullWidth && $fullWidth,
    variant !== 'primary' && themed($variants[variant]),
    variant === 'primary' && theme.elevation('md'),
    isDisabled && $disabled,
    $styleOverride,
  ];

  const innerStyle = themed($inner);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{disabled: isDisabled}}
      disabled={isDisabled}
      pressScale={0.96}
      pressOpacity={0.95}
      style={shellStyle}
      {...rest}>
      {variant === 'primary' ? (
        <LinearGradient
          colors={[...theme.colors.gradients.primary]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={innerStyle}>
          {content}
        </LinearGradient>
      ) : (
        <View style={innerStyle}>{content}</View>
      )}
    </AnimatedPressable>
  );
}

const $base: ThemedStyle<ViewStyle> = theme => ({
  minHeight: 48,
  minWidth: 48,
  borderRadius: theme.radius.md,
  // 'stretch' rather than 'center' so the gradient fill spans the full
  // height of the control instead of collapsing to the label.
  alignItems: 'stretch',
  justifyContent: 'center',
  flexDirection: 'row',
  overflow: 'hidden',
});

const $sizes: Record<ButtonSize, ThemedStyle<ViewStyle>> = {
  sm: () => ({minHeight: 40}),
  md: () => ({minHeight: 48}),
  lg: theme => ({minHeight: 56, borderRadius: theme.radius.lg}),
};

/** Carries the padding so the gradient reaches the control's edges. */
const $inner: ThemedStyle<ViewStyle> = theme => ({
  flexGrow: 1,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing.xs,
  paddingHorizontal: theme.spacing.md,
  paddingVertical: theme.spacing.xs,
});

const $variants: Record<ButtonVariant, ThemedStyle<ViewStyle>> = {
  primary: theme => ({backgroundColor: theme.colors.tint}),
  secondary: theme => ({
    backgroundColor: theme.colors.tintSoft,
    borderWidth: 1,
    borderColor: theme.colors.border,
  }),
  ghost: () => ({backgroundColor: 'transparent'}),
  danger: theme => ({backgroundColor: theme.colors.errorBackground}),
};

const $textVariants: Record<ButtonVariant, ThemedStyle<TextStyle>> = {
  primary: theme => ({color: theme.colors.textInverse}),
  secondary: theme => ({color: theme.colors.tint}),
  ghost: theme => ({color: theme.colors.tint}),
  danger: theme => ({color: theme.colors.error}),
};

const $fullWidth: ViewStyle = {
  alignSelf: 'stretch',
};

const $disabled: ViewStyle = {
  opacity: 0.45,
};
