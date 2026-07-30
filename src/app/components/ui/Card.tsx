import {ReactNode} from 'react';
import {StyleProp, View, ViewStyle} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {AnimatedPressable} from './AnimatedPressable';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ElevationLevel, ThemedStyle} from '../../theme';

export type CardVariant = 'elevated' | 'glass' | 'outlined' | 'sunken';

export interface CardProps {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /**
   * `elevated` — the default opaque surface.
   * `glass`    — gradient-washed surface with a light-catching hairline.
   * `outlined` — flat, hairline only. For dense groupings.
   * `sunken`   — recedes below the page. For inset wells and empty slots.
   */
  variant?: CardVariant;
  elevation?: ElevationLevel;
  /** Makes the whole card a pressable surface with scale feedback. */
  onPress?: () => void;
  accessibilityLabel?: string;
  padded?: boolean;
}

/**
 * The app's surface primitive.
 *
 * The `glass` variant is why this wraps a gradient rather than a plain `View`:
 * a card filled with one flat colour reads as a default component, whereas a
 * barely-perceptible vertical wash plus a light-catching hairline reads as a
 * physical pane. The effect is subtle by design — if you can point at the
 * gradient, it's too strong.
 */
export function Card(props: CardProps) {
  const {
    children,
    style,
    variant = 'elevated',
    elevation = 'md',
    onPress,
    accessibilityLabel,
    padded = true,
  } = props;
  const {themed, theme} = useAppTheme();

  const isFlat = variant === 'outlined' || variant === 'sunken';

  const surfaceStyle = [
    themed($base),
    padded && variant !== 'glass' && themed($padded),
    variant === 'elevated' && themed($elevated),
    variant === 'outlined' && themed($outlined),
    variant === 'sunken' && themed($sunken),
    variant === 'glass' && themed($glass),
    !isFlat && theme.elevation(elevation),
    style,
  ];

  const inner =
    variant === 'glass' ? (
      <LinearGradient
        colors={[...theme.colors.gradients.glass]}
        start={{x: 0, y: 0}}
        end={{x: 0.6, y: 1}}
        style={padded ? themed($padded) : undefined}>
        {children}
      </LinearGradient>
    ) : (
      children
    );

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        pressScale={0.985}
        style={surfaceStyle}>
        {inner}
      </AnimatedPressable>
    );
  }

  return <View style={surfaceStyle}>{inner}</View>;
}

const $base: ThemedStyle<ViewStyle> = theme => ({
  borderRadius: theme.radius.lg,
  overflow: 'hidden',
});

const $padded: ThemedStyle<ViewStyle> = theme => ({
  padding: theme.spacing.sm,
});

const $elevated: ThemedStyle<ViewStyle> = theme => ({
  backgroundColor: theme.colors.cardBackground,
});

const $outlined: ThemedStyle<ViewStyle> = theme => ({
  backgroundColor: theme.colors.cardBackground,
  borderWidth: 1,
  borderColor: theme.colors.border,
});

const $sunken: ThemedStyle<ViewStyle> = theme => ({
  backgroundColor: theme.colors.sunken,
});

const $glass: ThemedStyle<ViewStyle> = theme => ({
  backgroundColor: theme.colors.cardBackground,
  borderWidth: 1,
  borderColor: theme.colors.glassStroke,
});
