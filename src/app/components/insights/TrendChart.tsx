import {TextStyle, View, ViewStyle} from 'react-native';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export interface TrendChartPoint {
  label: string;
  /** 1-5, or null for a day with no entry. */
  score: number | null;
}

export interface TrendChartProps {
  points: TrendChartPoint[];
  height?: number;
}

/**
 * A lightweight bar chart, deliberately no numeric y-axis — the mood
 * color ramp carries the meaning instead of gridlines and labels.
 */
export function TrendChart(props: TrendChartProps) {
  const {points, height = 120} = props;
  const {themed, theme} = useAppTheme();

  return (
    <View style={[themed($row), {height}]}>
      {points.map((point, index) => {
        const barHeight = point.score ? (point.score / 5) * height : 4;
        const color =
          point.score != null
            ? theme.colors.moodScale[point.score - 1]
            : theme.colors.border;
        return (
          <View key={`${point.label}-${index}`} style={$column}>
            <View style={$barTrack}>
              <View
                style={[
                  $bar,
                  {height: barHeight, backgroundColor: color},
                ]}
              />
            </View>
            <Text text={point.label} size="xxs" style={themed($label)} />
          </View>
        );
      })}
    </View>
  );
}

const $row: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'flex-end',
  gap: theme.spacing.xxxs,
});

const $column: ViewStyle = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'flex-end',
};

const $barTrack: ViewStyle = {
  flex: 1,
  width: '100%',
  justifyContent: 'flex-end',
  alignItems: 'center',
};

const $bar: ViewStyle = {
  width: '60%',
  borderRadius: 6,
  minHeight: 4,
};

const $label: ThemedStyle<TextStyle> = theme => ({
  marginTop: theme.spacing.xxxs,
  color: theme.colors.textDim,
});
