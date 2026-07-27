import {useEffect} from 'react';
import {Pressable, StyleProp, TextStyle, View, ViewStyle} from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
import type {ThemedStyle} from '../../theme';

export const MOOD_LABELS = ['Low', 'Down', 'Steady', 'Good', 'Great'] as const;

/** Copy shown beneath the arc once a score is chosen. */
const MOOD_DESCRIPTIONS = [
  'A heavy day. Worth noting, not fixing.',
  'Running below your usual.',
  'Level. Nothing pulling either way.',
  'A good day — more up than down.',
  'Genuinely bright.',
] as const;

const NODE_SIZE = 58;
/** Vertical offsets tracing a gentle arc rather than a straight row. */
const ARC_OFFSETS = [22, 9, 0, 9, 22];

export interface MoodScorePickerProps {
  value: number | null;
  onChange: (score: number) => void;
  disabled?: boolean;
  /** Hides the description line beneath the arc. */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * The app's signature interaction: five nodes on a gentle arc.
 *
 * Everything about this is deliberate. The arc (rather than a row) makes the
 * midpoint read as neutral and the extremes as departures from it, which is
 * exactly the mental model of a mood scale. Unselected nodes sit desaturated
 * and small so the chosen one is unmistakable at a glance. And the selection
 * spring is `gentle`, not `bouncy` — a mood entry shouldn't feel like scoring
 * a point.
 */
export function MoodScorePicker(props: MoodScorePickerProps) {
  const {value, onChange, disabled, compact = false, style} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();

  return (
    <View style={style}>
      <View style={themed($row)}>
        {MOOD_LABELS.map((label, index) => {
          const score = index + 1;
          return (
            <MoodNode
              key={score}
              score={score}
              label={label}
              color={theme.colors.moodScale[index]}
              selected={value === score}
              disabled={disabled}
              reduceMotion={reduceMotion}
              offsetY={ARC_OFFSETS[index]}
              onPress={() => onChange(score)}
            />
          );
        })}
      </View>

      {!compact ? (
        <View style={themed($descriptionSlot)}>
          <Text
            preset="caption"
            text={
              value ? MOOD_DESCRIPTIONS[value - 1] : 'Tap the one that fits.'
            }
            style={themed($description)}
          />
        </View>
      ) : null}
    </View>
  );
}

interface MoodNodeProps {
  score: number;
  label: string;
  color: string;
  selected: boolean;
  disabled?: boolean;
  reduceMotion: boolean;
  offsetY: number;
  onPress: () => void;
}

function MoodNode(props: MoodNodeProps) {
  const {
    score,
    label,
    color,
    selected,
    disabled,
    reduceMotion,
    offsetY,
    onPress,
  } = props;
  const {themed, theme} = useAppTheme();

  const selection = useSharedValue(selected ? 1 : 0);
  const pressed = useSharedValue(0);

  useEffect(() => {
    selection.value = reduceMotion
      ? withTiming(selected ? 1 : 0, {duration: 0})
      : withSpring(selected ? 1 : 0, theme.springs.gentle);
  }, [selected, reduceMotion, selection, theme.springs.gentle]);

  // Press and selection compose into one transform so a tap on an already
  // selected node still gives feedback instead of appearing inert.
  const combined = useDerivedValue(
    () => selection.value - pressed.value * 0.35,
  );

  const $node = useAnimatedStyle(() => ({
    transform: [{scale: interpolate(combined.value, [0, 1], [0.82, 1.14])}],
    opacity: interpolate(selection.value, [0, 1], [0.55, 1]),
    backgroundColor: color,
  }));

  const $halo = useAnimatedStyle(() => ({
    opacity: interpolate(selection.value, [0, 1], [0, 0.22]),
    transform: [{scale: interpolate(selection.value, [0, 1], [0.6, 1])}],
    backgroundColor: color,
  }));

  const $labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      selection.value,
      [0, 1],
      [theme.colors.textDim, theme.colors.text],
    ),
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        if (!reduceMotion && !disabled) {
          pressed.value = withSpring(1, theme.springs.press);
        }
      }}
      onPressOut={() => {
        if (!reduceMotion && !disabled) {
          pressed.value = withSpring(0, theme.springs.press);
        }
      }}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{selected, disabled}}
      accessibilityLabel={`Mood ${score} of 5, ${label}`}
      hitSlop={8}
      style={[themed($nodeTouchArea), {marginTop: offsetY}]}>
      <View style={themed($nodeStack)}>
        <Animated.View style={[themed($haloBase), $halo]} pointerEvents="none" />
        <Animated.View style={[themed($nodeBase), $node]}>
          <Text text={String(score)} weight="bold" style={themed($nodeText)} />
        </Animated.View>
      </View>
      <Animated.Text style={[themed($nodeLabel), $labelStyle]}>
        {label}
      </Animated.Text>
    </Pressable>
  );
}

const $row: ThemedStyle<ViewStyle> = () => ({
  flexDirection: 'row',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
});

const $nodeTouchArea: ThemedStyle<ViewStyle> = theme => ({
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 48,
  gap: theme.spacing.xxs,
});

const $nodeStack: ThemedStyle<ViewStyle> = () => ({
  width: NODE_SIZE + 18,
  height: NODE_SIZE + 18,
  alignItems: 'center',
  justifyContent: 'center',
});

const $haloBase: ThemedStyle<ViewStyle> = theme => ({
  position: 'absolute',
  width: NODE_SIZE + 18,
  height: NODE_SIZE + 18,
  borderRadius: theme.radius.pill,
});

const $nodeBase: ThemedStyle<ViewStyle> = theme => ({
  width: NODE_SIZE,
  height: NODE_SIZE,
  borderRadius: theme.radius.pill,
  alignItems: 'center',
  justifyContent: 'center',
});

const $nodeText: ThemedStyle<TextStyle> = () => ({
  color: '#FFFFFF',
  fontSize: 18,
});

const $nodeLabel: ThemedStyle<TextStyle> = theme => ({
  fontSize: 11,
  letterSpacing: 0.4,
  fontWeight: '600',
  color: theme.colors.textDim,
});

// Reserved height so the arc doesn't jump when the description appears.
const $descriptionSlot: ThemedStyle<ViewStyle> = theme => ({
  minHeight: 38,
  justifyContent: 'center',
  marginTop: theme.spacing.ssm,
});

const $description: ThemedStyle<TextStyle> = () => ({
  textAlign: 'center',
});
