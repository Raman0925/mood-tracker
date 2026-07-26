import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {observer} from 'mobx-react-lite';
import {addMonths, format, formatISO, subMonths} from 'date-fns';
import {View, ViewStyle} from 'react-native';
import {Button, MoodCalendarGrid, Screen, Text} from '../components';
import {moodStore} from '../models/MoodStore';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';
import type {RootNavigationProp} from '../navigators/AppStackParamList';

export const CalendarScreen = observer(function CalendarScreen() {
  const {themed} = useAppTheme();
  const navigation = useNavigation<RootNavigationProp>();
  const [month, setMonth] = useState(new Date());

  // Computed directly (not memoized) so edits to an existing entry's score
  // or date are picked up immediately — an entries.length-keyed memo would
  // miss those since the count doesn't change, and this screen stays
  // mounted across tab switches so a stale memo would persist indefinitely.
  const moodByDate: Record<string, number> = {};
  const entryIdByDate: Record<string, string> = {};
  for (const entry of moodStore.activeEntries) {
    const key = format(new Date(entry.loggedAt), 'yyyy-MM-dd');
    moodByDate[key] = entry.moodScore;
    entryIdByDate[key] = entry.id;
  }

  function handleSelectDate(date: Date) {
    const key = format(date, 'yyyy-MM-dd');
    const entryId = entryIdByDate[key];
    if (entryId) {
      navigation.navigate('EntryDetail', {entryId});
    } else {
      navigation.navigate('EntryForm', {mode: 'add', date: formatISO(date)});
    }
  }

  return (
    <Screen preset="fixed" style={themed($container)}>
      <View style={themed($monthRow)}>
        <Button
          label="Prev"
          variant="ghost"
          onPress={() => setMonth(current => subMonths(current, 1))}
        />
        <Text preset="subheading" text={format(month, 'MMMM yyyy')} />
        <Button
          label="Next"
          variant="ghost"
          onPress={() => setMonth(current => addMonths(current, 1))}
        />
      </View>

      <MoodCalendarGrid
        month={month}
        moodByDate={moodByDate}
        onSelectDate={handleSelectDate}
      />
    </Screen>
  );
});

const $container: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  padding: theme.spacing.sm,
  gap: theme.spacing.md,
});

const $monthRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing.xs,
});
