import {ReactNode} from 'react';
import {TextStyle, View, ViewStyle} from 'react-native';
import {Card} from '../ui/Card';
import {FadeInView} from '../ui/FadeInView';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

export type StatTrend = 'up' | 'down' | 'flat';

export interface StatCardProps {
  label: string;
  value: string;
  /** Small unit or qualifier rendered after the value, e.g. "/ 5". */
  unit?: string;
  /** Draws a small directional chip. */
  trend?: StatTrend;
  accentColor?: string;
  /** A sparkline or other visual rendered beneath the value. */
  visual?: ReactNode;
  index?: number;
}

const TREND_GLYPH: Record<StatTrend, string> = {
  up: '↑',
  down: '↓',
  flat: '→',
};

/**
 * A single metric.
 *
 * The value uses tabular figures so a number ticking from 3.9 to 4.0 doesn't
 * shift the layout, and the trend chip is coloured by direction *without*
 * using red for "down" — in a mood tracker, a downward week is information,
 * not a failure state, so it takes the same calm slate as mood level 1.
 */
export function StatCard(props: StatCardProps) {
  const {label, value, unit, trend, accentColor, visual, index = 0} = props;
  const {themed, theme} = useAppTheme();

  const trendColor =
    trend === 'up'
      ? theme.colors.accentSecondary
      : trend === 'down'
      ? theme.colors.palette.mood1
      : theme.colors.textDim;

  return (
    <FadeInView index={index} style={themed($flex)}>
      <Card variant="elevated" elevation="sm" style={themed($card)}>
        <Text preset="overline" text={label} numberOfLines={1} />

        <View style={themed($valueRow)}>
          <Text
            preset="metric"
            text={value}
            style={[themed($value), accentColor ? {color: accentColor} : null]}
            numberOfLines={1}
            adjustsFontSizeToFit
          />
          {unit ? <Text preset="caption" text={unit} /> : null}
        </View>

        {trend ? (
          <View style={[themed($trendChip), {backgroundColor: `${trendColor}1A`}]}>
            <Text
              text={TREND_GLYPH[trend]}
              size="micro"
              weight="bold"
              style={{color: trendColor}}
            />
          </View>
        ) : null}

        {visual}
      </Card>
    </FadeInView>
  );
}

const $flex: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
});

const $card: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.xxs,
  minHeight: 108,
  justifyContent: 'center',
});

const $valueRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'baseline',
  gap: theme.spacing.xxxs,
});

const $value: ThemedStyle<TextStyle> = () => ({
  flexShrink: 1,
});

const $trendChip: ThemedStyle<ViewStyle> = theme => ({
  alignSelf: 'flex-start',
  width: 22,
  height: 22,
  borderRadius: theme.radius.pill,
  alignItems: 'center',
  justifyContent: 'center',
});
