import {useEffect} from 'react';
import {TextStyle, ViewStyle} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
import type {ThemedStyle} from '../../theme';

export interface StreakPillProps {
  days: number;
  /** Renders on the dark gradient wash instead of a page surface. */
  onWash?: boolean;
}

/**
 * The streak indicator.
 *
 * Amber is the only warm colour in the palette and this is the only place it
 * appears at full strength — scarcity is what makes it feel like a reward.
 * The pill pulses once when the count changes and never otherwise; a
 * permanently animating badge would turn encouragement into pressure, which
 * is the opposite of what a mood journal should do.
 */
export function StreakPill(props: StreakPillProps) {
  const {days, onWash = false} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion || days <= 0) {
      return;
    }
    scale.value = withSequence(
      withSpring(1.12, theme.springs.bouncy),
      withSpring(1, theme.springs.gentle),
    );
  }, [days, reduceMotion, scale, theme.springs.bouncy, theme.springs.gentle]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  if (days <= 0) {
    return null;
  }

  const label = `${days} day${days === 1 ? '' : 's'}`;

  return (
    <Animated.View
      style={animatedStyle}
      accessibilityRole="text"
      accessibilityLabel={`Current streak: ${label}`}>
      <LinearGradient
        colors={[...theme.colors.gradients.warm]}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={[themed($pill), !onWash && theme.elevation('sm')]}>
        <Text text="✦" size="caption" style={themed($glyph)} />
        <Text
          text={label}
          weight="semibold"
          size="caption"
          style={themed($label)}
        />
      </LinearGradient>
    </Animated.View>
  );
}

const $pill: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.xxs,
  paddingHorizontal: theme.spacing.ssm,
  paddingVertical: theme.spacing.xxs,
  borderRadius: theme.radius.pill,
});

const $label: ThemedStyle<TextStyle> = () => ({
  color: '#FFFFFF',
});

const $glyph: ThemedStyle<TextStyle> = () => ({
  color: 'rgba(255,255,255,0.9)',
});
