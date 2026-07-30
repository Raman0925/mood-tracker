import {ReactNode, useCallback} from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

export interface AnimatedPressableProps extends Omit<PressableProps, 'style'> {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** How far the surface scales down on press. Larger surfaces need less. */
  pressScale?: number;
  /** Opacity applied alongside the scale. */
  pressOpacity?: number;
  /** Disables the press animation entirely (still fires onPress). */
  disableAnimation?: boolean;
}

/**
 * The app's single press primitive.
 *
 * Scale-on-press is the tactile signature of a premium app: the surface
 * physically yields under the finger instead of blinking to 50% opacity.
 * Because the spring runs on the UI thread via Reanimated, it stays smooth
 * even while the JS thread is busy re-rendering a list or recomputing
 * insights — which is precisely when the old `Animated` version would stutter.
 */
export function AnimatedPressable(props: AnimatedPressableProps) {
  const {
    children,
    style,
    pressScale = 0.97,
    pressOpacity = 0.9,
    disableAnimation = false,
    onPressIn,
    onPressOut,
    disabled,
    ...rest
  } = props;

  const {theme} = useAppTheme();
  const reduceMotion = useReduceMotion();
  const pressed = useSharedValue(0);

  const inactive = disabled || disableAnimation || reduceMotion;

  const handlePressIn = useCallback<NonNullable<PressableProps['onPressIn']>>(
    event => {
      if (!inactive) {
        pressed.value = withSpring(1, theme.springs.press);
      }
      onPressIn?.(event);
    },
    [inactive, onPressIn, pressed, theme.springs.press],
  );

  const handlePressOut = useCallback<NonNullable<PressableProps['onPressOut']>>(
    event => {
      if (!inactive) {
        pressed.value = withSpring(0, theme.springs.press);
      }
      onPressOut?.(event);
    },
    [inactive, onPressOut, pressed, theme.springs.press],
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: 1 - pressed.value * (1 - pressScale)}],
    opacity: 1 - pressed.value * (1 - pressOpacity),
  }));

  return (
    <AnimatedPressableBase
      accessibilityRole="button"
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, animatedStyle]}
      {...rest}>
      {children}
    </AnimatedPressableBase>
  );
}

/**
 * Fades and lifts a value between two states without a spring — for things
 * like selection highlights where a bounce would be noise.
 */
export function useToggleProgress(active: boolean, durationMs: number) {
  const reduceMotion = useReduceMotion();
  const progress = useSharedValue(active ? 1 : 0);

  progress.value = withTiming(active ? 1 : 0, {
    duration: reduceMotion ? 0 : durationMs,
  });

  return progress;
}
