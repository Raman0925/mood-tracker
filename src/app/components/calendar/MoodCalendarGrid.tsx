import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {TextStyle, View, ViewStyle} from 'react-native';
import Animated, {FadeIn, ZoomIn} from 'react-native-reanimated';
import {Text} from '../Text';
import {AnimatedPressable} from '../ui/AnimatedPressable';
import {useAppTheme} from '../../utils/useAppTheme';
import {useReduceMotion} from '../../utils/useReduceMotion';
import type {ThemedStyle} from '../../theme';

const WEEKDAY_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export interface MoodCalendarGridProps {
  month: Date;
  /** Keyed by `yyyy-MM-dd`. */
  moodByDate: Record<string, number>;
  onSelectDate: (date: Date) => void;
  selectedDate?: Date;
}

/**
 * Month grid where each logged day is a filled mood tile.
 *
 * Filled rounded squares rather than dots: a dot grid reads as sparse and
 * incidental, while a tile grid turns a logged month into a small mosaic you
 * can read at a glance — this is the screen users screenshot. Unlogged days
 * in the current month stay as faint outlines so the gaps are visible without
 * feeling like scolding, and days outside the month drop to low opacity
 * instead of disappearing, which keeps the grid's rhythm intact.
 */
export function MoodCalendarGrid(props: MoodCalendarGridProps) {
  const {month, moodByDate, onSelectDate, selectedDate} = props;
  const {themed, theme} = useAppTheme();
  const reduceMotion = useReduceMotion();

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  });

  return (
    <View>
      <View style={themed($weekHeaderRow)}>
        {WEEKDAY_HEADERS.map((label, index) => (
          <Text
            key={`${label}-${index}`}
            preset="overline"
            text={label}
            style={themed($weekHeaderLabel)}
          />
        ))}
      </View>

      <View style={themed($grid)}>
        {days.map((day, index) => {
          const key = format(day, 'yyyy-MM-dd');
          const score = moodByDate[key];
          const inMonth = isSameMonth(day, month);
          const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
          const today = isToday(day);

          return (
            <AnimatedPressable
              key={key}
              onPress={() => onSelectDate(day)}
              pressScale={0.88}
              accessibilityLabel={
                score
                  ? `${format(day, 'MMMM d')}, mood ${score} of 5`
                  : `${format(day, 'MMMM d')}, no entry`
              }
              accessibilityState={{selected: isSelected}}
              style={themed($cell)}>
              <Animated.View
                entering={
                  reduceMotion
                    ? undefined
                    : FadeIn.duration(theme.timing.fast).delay(
                        Math.min(index, 20) * 12,
                      )
                }
                style={[
                  themed($tile),
                  !inMonth && $outOfMonth,
                  score
                    ? {backgroundColor: theme.colors.moodScale[score - 1]}
                    : themed($tileEmpty),
                  isSelected && {
                    borderWidth: 2,
                    borderColor: theme.colors.tint,
                  },
                ]}>
                <Text
                  text={String(day.getDate())}
                  size="caption"
                  weight={today || isSelected ? 'bold' : 'medium'}
                  style={
                    score
                      ? $dayNumberOnMood
                      : themed(inMonth ? $dayNumber : $dayNumberDim)
                  }
                />

                {today ? (
                  <Animated.View
                    entering={reduceMotion ? undefined : ZoomIn.delay(240)}
                    style={[
                      themed($todayDot),
                      {
                        backgroundColor: score
                          ? '#FFFFFF'
                          : theme.colors.tint,
                      },
                    ]}
                  />
                ) : null}
              </Animated.View>
            </AnimatedPressable>
          );
        })}
      </View>
    </View>
  );
}

const $weekHeaderRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  marginBottom: theme.spacing.xs,
});

const $weekHeaderLabel: ThemedStyle<TextStyle> = () => ({
  flex: 1,
  textAlign: 'center',
});

const $grid: ThemedStyle<ViewStyle> = () => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
});

const $cell: ThemedStyle<ViewStyle> = () => ({
  width: `${100 / 7}%`,
  aspectRatio: 1,
  alignItems: 'center',
  justifyContent: 'center',
  padding: 3,
});

const $tile: ThemedStyle<ViewStyle> = theme => ({
  width: '100%',
  height: '100%',
  borderRadius: theme.radius.sm,
  alignItems: 'center',
  justifyContent: 'center',
});

const $tileEmpty: ThemedStyle<ViewStyle> = theme => ({
  backgroundColor: theme.colors.sunken,
  borderWidth: 1,
  borderColor: theme.colors.border,
});

const $outOfMonth: ViewStyle = {
  opacity: 0.35,
};

const $dayNumberOnMood: TextStyle = {
  color: '#FFFFFF',
};

const $dayNumber: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textSecondary,
});

const $dayNumberDim: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
});

const $todayDot: ThemedStyle<ViewStyle> = () => ({
  position: 'absolute',
  bottom: 5,
  width: 4,
  height: 4,
  borderRadius: 2,
});
