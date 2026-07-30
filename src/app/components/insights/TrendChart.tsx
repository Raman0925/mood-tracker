import {useMemo, useState} from 'react';
import {LayoutChangeEvent, TextStyle, View, ViewStyle} from 'react-native';
import {LineChart} from 'react-native-gifted-charts';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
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

const Y_LABELS = ['', 'Low', '', 'Steady', '', 'Great'];

/**
 * The 14-day mood curve.
 *
 * A smoothed area line rather than bars, for a specific reason: bars imply
 * discrete, comparable quantities, while a curve implies a continuous state
 * that drifts. Mood is the second thing. The gradient area beneath the line
 * gives the chart visual weight without adding gridline clutter.
 *
 * Days with no entry are genuine gaps — the line breaks rather than
 * interpolating through them, because inventing a mood the user never logged
 * would be a lie in a chart they may read as a record of themselves.
 */
export function TrendChart(props: TrendChartProps) {
  const {points, height = 180} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();
  const [width, setWidth] = useState(0);

  const data = useMemo(
    () =>
      points.map(point => ({
        value: point.score ?? 0,
        label: point.label,
        hideDataPoint: point.score == null,
        dataPointColor:
          point.score != null
            ? theme.colors.moodScale[point.score - 1]
            : 'transparent',
        labelTextStyle: {
          color: theme.colors.textDim,
          fontSize: 10,
        },
      })),
    [points, theme.colors.moodScale, theme.colors.textDim],
  );

  function handleLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width);
  }

  // gifted-charts needs explicit pixel spacing, so the chart is measured
  // rather than assuming a screen width — this keeps it correct on tablets
  // and in split view.
  const spacing = width > 0 ? Math.max(14, (width - 56) / points.length) : 22;

  return (
    <View style={themed($container)} onLayout={handleLayout}>
      {width > 0 ? (
        <LineChart
          data={data}
          height={height}
          width={width - 44}
          spacing={spacing}
          initialSpacing={12}
          endSpacing={0}
          adjustToWidth
          // Scale
          maxValue={5}
          noOfSections={5}
          stepValue={1}
          yAxisLabelTexts={Y_LABELS}
          yAxisTextStyle={themed($axisLabel)}
          yAxisThickness={0}
          xAxisThickness={0}
          rulesType="solid"
          rulesColor={theme.colors.border}
          // Line
          curved
          curvature={0.2}
          thickness={3}
          color={theme.colors.tint}
          // Area fill
          areaChart
          startFillColor={theme.colors.tint}
          endFillColor={theme.colors.tint}
          startOpacity={0.22}
          endOpacity={0.01}
          // Points
          dataPointsRadius={4}
          dataPointsColor={theme.colors.tint}
          focusEnabled
          showStripOnFocus
          stripColor={theme.colors.borderStrong}
          stripHeight={height}
          // Motion
          isAnimated={!reduceMotion}
          animationDuration={reduceMotion ? 0 : 900}
          animateOnDataChange={!reduceMotion}
          onDataChangeAnimationDuration={reduceMotion ? 0 : 400}
          backgroundColor="transparent"
          disableScroll
        />
      ) : (
        <View style={{height}} />
      )}
    </View>
  );
}

/** Compact sparkline used inside stat cards. */
export function Sparkline(props: {
  values: number[];
  color?: string;
  height?: number;
  width?: number;
}) {
  const {values, color, height = 44, width = 96} = props;
  const {theme} = useAppTheme();
  const reduceMotion = useReduceMotion();

  if (values.length < 2) {
    return <View style={{height, width}} />;
  }

  const lineColor = color ?? theme.colors.accentSecondary;

  return (
    <LineChart
      data={values.map(value => ({value}))}
      height={height}
      width={width}
      spacing={width / values.length}
      initialSpacing={0}
      endSpacing={0}
      maxValue={5}
      hideYAxisText
      hideAxesAndRules
      hideDataPoints
      curved
      thickness={2}
      color={lineColor}
      areaChart
      startFillColor={lineColor}
      endFillColor={lineColor}
      startOpacity={0.2}
      endOpacity={0}
      isAnimated={!reduceMotion}
      animationDuration={reduceMotion ? 0 : 700}
      backgroundColor="transparent"
      disableScroll
      adjustToWidth
    />
  );
}

const $container: ThemedStyle<ViewStyle> = theme => ({
  marginLeft: -theme.spacing.xxs,
});

const $axisLabel: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
  fontSize: 10,
});

/** Re-exported so screens can render a legend without importing the palette. */
export function TrendLegend() {
  const {themed, theme} = useAppTheme();
  return (
    <View style={themed($legendRow)}>
      {theme.colors.moodScale.map((color, index) => (
        <View key={color} style={themed($legendItem)}>
          <View style={[themed($legendDot), {backgroundColor: color}]} />
          <Text preset="caption" text={String(index + 1)} />
        </View>
      ))}
    </View>
  );
}

const $legendRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.ssm,
});

const $legendItem: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.xxxs,
});

const $legendDot: ThemedStyle<ViewStyle> = theme => ({
  width: 8,
  height: 8,
  borderRadius: theme.radius.pill,
});
