import {useEffect} from 'react';
import {View, ViewStyle} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
import type {ThemedStyle} from '../../theme';

export interface TagCorrelationItem {
  tagLabel: string;
  average: number;
}

export interface TagCorrelationListProps {
  items: TagCorrelationItem[];
  /** Caps how many rows render. The tail is rarely meaningful. */
  limit?: number;
}

/**
 * Tag → average mood, ordered by the caller.
 *
 * Each row is a proportional bar rather than a bare number, because the
 * comparison between tags is the whole point and humans read length far
 * faster than they read decimals. Bars fill from zero on mount with a small
 * per-row delay, which makes the ranking legible as it draws.
 */
export function TagCorrelationList(props: TagCorrelationListProps) {
  const {items, limit = 8} = props;
  const {themed} = useAppTheme();

  const visible = items.slice(0, limit);

  return (
    <View style={themed($list)}>
      {visible.map((item, index) => (
        <CorrelationRow key={item.tagLabel} item={item} index={index} />
      ))}
    </View>
  );
}

function CorrelationRow(props: {item: TagCorrelationItem; index: number}) {
  const {item, index} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();

  const colorIndex = Math.min(4, Math.max(0, Math.round(item.average) - 1));
  const color = theme.colors.moodScale[colorIndex];
  const ratio = Math.max(0, Math.min(1, item.average / 5));

  const progress = useSharedValue(reduceMotion ? ratio : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? ratio
      : withDelay(
          index * theme.timing.stagger,
          withTiming(ratio, {duration: theme.timing.slow}),
        );
  }, [ratio, index, reduceMotion, progress, theme.timing.stagger, theme.timing.slow]);

  const $fill = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
    backgroundColor: color,
  }));

  return (
    <View style={themed($row)}>
      <View style={themed($labelRow)}>
        <Text text={item.tagLabel} size="caption" weight="medium" />
        <Text
          text={item.average.toFixed(1)}
          size="caption"
          weight="semibold"
          style={{color}}
        />
      </View>
      <View style={themed($track)}>
        <Animated.View style={[themed($fillBase), $fill]} />
      </View>
    </View>
  );
}

const $list: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.ssm,
});

const $row: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.xxs,
});

const $labelRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing.xs,
});

const $track: ThemedStyle<ViewStyle> = theme => ({
  height: 8,
  borderRadius: theme.radius.pill,
  backgroundColor: theme.colors.sunken,
  overflow: 'hidden',
});

const $fillBase: ThemedStyle<ViewStyle> = theme => ({
  height: '100%',
  borderRadius: theme.radius.pill,
});
