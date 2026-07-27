import {StyleProp, TextStyle, View, ViewStyle} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {AnimatedPressable} from '../ui/AnimatedPressable';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
import type {ThemedStyle} from '../../theme';

export interface TagChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  size?: 'sm' | 'md';
  /** Small colour dot before the label — used in insight lists. */
  dotColor?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * A pill for a tag — interactive when `onPress` is given, static otherwise.
 *
 * Selection cross-fades background and text colour rather than swapping them
 * instantly. On a screen where users toggle several tags in a row, the
 * instant swap reads as flicker; a 180ms fade reads as a considered response.
 */
export function TagChip(props: TagChipProps) {
  const {label, selected = false, onPress, size = 'md', dotColor, style} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();

  const progress = useSharedValue(selected ? 1 : 0);
  progress.value = withTiming(selected ? 1 : 0, {
    duration: reduceMotion ? 0 : theme.timing.fast,
  });

  const $animatedChip = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [theme.colors.sunken, theme.colors.tint],
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [theme.colors.border, theme.colors.tint],
    ),
  }));

  const $animatedText = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [theme.colors.textSecondary, theme.colors.textInverse],
    ),
  }));

  const chipStyle = [
    themed($chip),
    size === 'sm' && themed($chipSm),
    style,
  ];

  const content = (
    <>
      {dotColor ? (
        <View style={[themed($dot), {backgroundColor: dotColor}]} />
      ) : null}
      <Animated.Text
        style={[themed(size === 'sm' ? $textSm : $text), $animatedText]}
        numberOfLines={1}>
        {label}
      </Animated.Text>
    </>
  );

  if (!onPress) {
    return (
      <Animated.View style={[chipStyle, $animatedChip]}>{content}</Animated.View>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{checked: selected}}
      accessibilityLabel={label}
      pressScale={0.93}
      hitSlop={6}
      style={[chipStyle, $animatedChip]}>
      {content}
    </AnimatedPressable>
  );
}

const $chip: ThemedStyle<ViewStyle> = theme => ({
  minHeight: 34,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing.xxs,
  paddingHorizontal: theme.spacing.ssm,
  paddingVertical: theme.spacing.xxs,
  borderRadius: theme.radius.pill,
  borderWidth: 1,
});

const $chipSm: ThemedStyle<ViewStyle> = theme => ({
  minHeight: 26,
  paddingHorizontal: theme.spacing.xs,
  paddingVertical: 2,
});

const $dot: ThemedStyle<ViewStyle> = theme => ({
  width: 7,
  height: 7,
  borderRadius: theme.radius.pill,
});

const $text: ThemedStyle<TextStyle> = () => ({
  fontSize: 13,
  fontWeight: '500',
  letterSpacing: 0.1,
});

const $textSm: ThemedStyle<TextStyle> = () => ({
  fontSize: 11,
  fontWeight: '600',
  letterSpacing: 0.3,
});
