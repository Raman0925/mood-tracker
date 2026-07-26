import {useEffect, useRef, useState} from 'react';
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';

export const MOOD_LABELS = ['Low', 'Down', 'Steady', 'Good', 'Great'] as const;

const NODE_SIZE = 52;
// Vertical offsets tracing a gentle arc rather than a straight row.
const ARC_OFFSETS = [20, 8, 0, 8, 20];

export interface MoodScorePickerProps {
  value: number | null;
  onChange: (score: number) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Mira's signature interaction: five nodes on a gentle arc, colored per the mood ramp. */
export function MoodScorePicker(props: MoodScorePickerProps) {
  const {value, onChange, disabled, style} = props;
  const {theme} = useAppTheme();
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then(enabled => mounted && setReduceMotion(enabled))
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <View style={[$row, style]}>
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
  const {score, label, color, selected, disabled, reduceMotion, offsetY, onPress} =
    props;
  const scale = useRef(new Animated.Value(selected ? 1.15 : 1)).current;

  useEffect(() => {
    Animated.timing(scale, {
      toValue: selected ? 1.15 : 1,
      duration: reduceMotion ? 0 : 150,
      useNativeDriver: true,
    }).start();
  }, [selected, reduceMotion, scale]);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{selected, disabled}}
      accessibilityLabel={`Mood ${score} of 5, ${label}`}
      hitSlop={8}
      style={[$nodeTouchArea, {marginTop: offsetY}]}>
      <Animated.View
        style={[
          $node,
          {
            backgroundColor: color,
            transform: [{scale}],
            opacity: selected ? 1 : 0.85,
          },
        ]}>
        <Text text={String(score)} weight="medium" style={$nodeText} />
      </Animated.View>
    </Pressable>
  );
}

const $row: ViewStyle = {
  flexDirection: 'row',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
};

const $nodeTouchArea: ViewStyle = {
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 44,
  minHeight: 44,
};

const $node: ViewStyle = {
  width: NODE_SIZE,
  height: NODE_SIZE,
  borderRadius: NODE_SIZE / 2,
  alignItems: 'center',
  justifyContent: 'center',
};

const $nodeText = {
  color: '#FFFFFF',
};
