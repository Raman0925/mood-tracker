import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {Pressable, TextStyle, View, ViewStyle} from 'react-native';
import {Text} from '../Text';
import {useAppTheme} from '../../utils/useAppTheme';
import type {ThemedStyle} from '../../theme';

const WEEKDAY_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export interface MoodCalendarGridProps {
  month: Date;
  /** Keyed by `yyyy-MM-dd`. */
  moodByDate: Record<string, number>;
  onSelectDate: (date: Date) => void;
  selectedDate?: Date;
}

/** Month grid where each day dot is colored by that day's mood score. */
export function MoodCalendarGrid(props: MoodCalendarGridProps) {
  const {month, moodByDate, onSelectDate, selectedDate} = props;
  const {themed, theme} = useAppTheme();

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
            text={label}
            size="xxs"
            style={themed($weekHeaderLabel)}
          />
        ))}
      </View>
      <View style={$grid}>
        {days.map(day => {
          const key = format(day, 'yyyy-MM-dd');
          const score = moodByDate[key];
          const inMonth = isSameMonth(day, month);
          const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;

          return (
            <Pressable
              key={key}
              onPress={() => onSelectDate(day)}
              accessibilityRole="button"
              accessibilityLabel={
                score
                  ? `${format(day, 'MMMM d')}, mood ${score} of 5`
                  : format(day, 'MMMM d')
              }
              style={$cell}>
              <View
                style={[
                  $dayCircle,
                  score
                    ? {backgroundColor: theme.colors.moodScale[score - 1]}
                    : {backgroundColor: 'transparent'},
                  isSelected && {borderWidth: 2, borderColor: theme.colors.tint},
                ]}>
                <Text
                  text={String(day.getDate())}
                  size="xs"
                  weight={isSelected ? 'medium' : 'normal'}
                  style={
                    score
                      ? $dayNumberOnMood
                      : themed(inMonth ? $dayNumber : $dayNumberDim)
                  }
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const $weekHeaderRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  marginBottom: theme.spacing.xxs,
});

const $weekHeaderLabel: ThemedStyle<TextStyle> = theme => ({
  flex: 1,
  textAlign: 'center',
  color: theme.colors.textDim,
});

const $grid: ViewStyle = {
  flexDirection: 'row',
  flexWrap: 'wrap',
};

const $cell: ViewStyle = {
  width: `${100 / 7}%`,
  aspectRatio: 1,
  alignItems: 'center',
  justifyContent: 'center',
};

const $dayCircle: ViewStyle = {
  width: '78%',
  height: '78%',
  borderRadius: 999,
  alignItems: 'center',
  justifyContent: 'center',
};

const $dayNumberOnMood: TextStyle = {
  color: '#FFFFFF',
};

const $dayNumber: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.text,
});

const $dayNumberDim: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.tintInactive,
});
