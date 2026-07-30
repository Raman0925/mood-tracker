import {useMemo, useState} from 'react';
import {LayoutChangeEvent, TextStyle, View} from 'react-native';
import {BarChart} from 'react-native-gifted-charts';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
import type {ThemedStyle} from '../../theme';

const WEEKDAY_ORDER = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

const SHORT_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export interface WeekdayRhythmChartProps {
  /** Average mood keyed by full weekday name. Missing days render empty. */
  averageByWeekday: Record<string, number>;
  height?: number;
}

/**
 * Average mood by day of week.
 *
 * This is the chart most likely to produce a genuine "huh" moment — weekly
 * rhythm is invisible day to day but obvious in aggregate. Bars are coloured
 * from the mood ramp by their own value rather than a single brand colour, so
 * the shape of the week is readable before any label is.
 *
 * Weeks start Monday, not Sunday: the interesting signal here is almost always
 * the working-week-to-weekend transition, and it's much easier to see when
 * those days sit adjacent at the end.
 */
export function WeekdayRhythmChart(props: WeekdayRhythmChartProps) {
  const {averageByWeekday, height = 150} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();
  const [width, setWidth] = useState(0);

  const data = useMemo(
    () =>
      WEEKDAY_ORDER.map((day, index) => {
        const average = averageByWeekday[day] ?? 0;
        const colorIndex = Math.min(
          4,
          Math.max(0, Math.round(average) - 1),
        );
        return {
          value: average,
          label: SHORT_LABELS[index],
          frontColor:
            average > 0 ? theme.colors.moodScale[colorIndex] : theme.colors.border,
          labelTextStyle: {color: theme.colors.textDim, fontSize: 11},
          topLabelComponent: () =>
            average > 0 ? (
              <Text
                text={average.toFixed(1)}
                size="micro"
                weight="semibold"
                style={themed($topLabel)}
              />
            ) : null,
        };
      }),
    [averageByWeekday, theme.colors.moodScale, theme.colors.border, theme.colors.textDim, themed],
  );

  function handleLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width);
  }

  const barWidth = width > 0 ? Math.max(18, (width - 70) / 11) : 22;

  return (
    <View onLayout={handleLayout}>
      {width > 0 ? (
        <BarChart
          data={data}
          height={height}
          width={width - 40}
          barWidth={barWidth}
          spacing={barWidth * 0.7}
          initialSpacing={barWidth * 0.5}
          roundedTop
          barBorderRadius={6}
          maxValue={5}
          noOfSections={5}
          stepValue={1}
          hideYAxisText
          yAxisThickness={0}
          xAxisThickness={0}
          rulesType="solid"
          rulesColor={theme.colors.border}
          isAnimated={!reduceMotion}
          animationDuration={reduceMotion ? 0 : 800}
          backgroundColor="transparent"
          disableScroll
          adjustToWidth
        />
      ) : (
        <View style={{height}} />
      )}
    </View>
  );
}

const $topLabel: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
  marginBottom: 2,
});
