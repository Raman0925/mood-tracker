import {ReactNode} from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  TextStyle,
  ViewStyle,
} from 'react-native';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  label?: string;
  children?: ReactNode;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

/** A quiet, journal-toned action button — no drop shadows, no shouting. */
export function Button(props: ButtonProps) {
  const {
    label,
    children,
    variant = 'primary',
    loading = false,
    disabled = false,
    style: $styleOverride,
    textStyle: $textStyleOverride,
    ...rest
  } = props;
  const {themed, theme} = useAppTheme();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{disabled: isDisabled}}
      disabled={isDisabled}
      style={({pressed}) => [
        themed($base),
        themed($variants[variant]),
        isDisabled && themed($disabled),
        pressed && !isDisabled && themed($pressed),
        $styleOverride,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? theme.colors.cardBackground : theme.colors.tint}
        />
      ) : (
        <Text
          text={label}
          weight="medium"
          style={[themed($textVariants[variant]), $textStyleOverride]}>
          {children}
        </Text>
      )}
    </Pressable>
  );
}

const $base: ThemedStyle<ViewStyle> = theme => ({
  minHeight: 44,
  minWidth: 44,
  paddingHorizontal: theme.spacing.md,
  paddingVertical: theme.spacing.xs,
  borderRadius: 16,
  alignItems: 'center',
  justifyContent: 'center',
  flexDirection: 'row',
});

const $variants: Record<ButtonVariant, ThemedStyle<ViewStyle>> = {
  primary: theme => ({backgroundColor: theme.colors.tint}),
  secondary: theme => ({
    backgroundColor: theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: theme.colors.border,
  }),
  ghost: () => ({backgroundColor: 'transparent'}),
};

const $textVariants: Record<ButtonVariant, ThemedStyle<TextStyle>> = {
  primary: theme => ({color: theme.colors.cardBackground}),
  secondary: theme => ({color: theme.colors.text}),
  ghost: theme => ({color: theme.colors.tint}),
};

const $pressed: ThemedStyle<ViewStyle> = () => ({
  opacity: 0.8,
});

const $disabled: ThemedStyle<ViewStyle> = () => ({
  opacity: 0.5,
});
