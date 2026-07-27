import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {observer} from 'mobx-react-lite';
import {
  addMonths,
  format,
  formatISO,
  isSameMonth,
  startOfMonth,
  subMonths,
} from 'date-fns';
import {TextStyle, View, ViewStyle} from 'react-native';
import {
  AnimatedPressable,
  Card,
  FadeInView,
  HeroHeader,
  MoodCalendarGrid,
  Screen,
  Text,
} from '../components';
import {moodStore} from '../models/MoodStore';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';
import type {RootNavigationProp} from '../navigators/AppStackParamList';

/**
 * Calendar.
 *
 * The month grid is the app's most screenshot-able view, so it gets the
 * strongest surface treatment: a raised card floating over the gradient with
 * the month's summary sitting directly beneath the mosaic. Forward navigation
 * stops at the current month — a mood tracker has nothing to show about
 * next week, and letting users scroll into empty future months just produces
 * a screen that looks broken.
 */
export const CalendarScreen = observer(function CalendarScreen() {
  const {themed, theme} = useAppTheme();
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

  const monthEntries = moodStore.activeEntries.filter(entry =>
    isSameMonth(new Date(entry.loggedAt), month),
  );
  const monthAverage =
    monthEntries.length > 0
      ? monthEntries.reduce((sum, entry) => sum + entry.moodScore, 0) /
        monthEntries.length
      : 0;

  const atCurrentMonth = isSameMonth(month, new Date());

  function handleSelectDate(date: Date) {
    const key = format(date, 'yyyy-MM-dd');
    const entryId = entryIdByDate[key];
    if (entryId) {
      navigation.navigate('EntryDetail', {entryId});
    } else if (date <= new Date()) {
      navigation.navigate('EntryForm', {mode: 'add', date: formatISO(date)});
    }
  }

  return (
    <Screen preset="scroll" contentContainerStyle={themed($content)}>
      <HeroHeader
        eyebrow="Your months"
        title="Calendar"
        subtitle={
          monthEntries.length > 0
            ? `${monthEntries.length} logged in ${format(month, 'MMMM')}`
            : `Nothing logged in ${format(month, 'MMMM')} yet`
        }
        tall
      />

      <View style={themed($body)}>
        <FadeInView>
          <Card variant="elevated" elevation="lg">
            <View style={themed($monthRow)}>
              <AnimatedPressable
                onPress={() => setMonth(current => subMonths(current, 1))}
                accessibilityLabel="Previous month"
                pressScale={0.9}
                hitSlop={10}
                style={themed($navButton)}>
                <Text text="‹" size="h3" style={themed($navGlyph)} />
              </AnimatedPressable>

              <Text preset="subheading" text={format(month, 'MMMM yyyy')} />

              <AnimatedPressable
                onPress={() =>
                  setMonth(current =>
                    startOfMonth(addMonths(current, 1)) > new Date()
                      ? current
                      : addMonths(current, 1),
                  )
                }
                disabled={atCurrentMonth}
                accessibilityLabel="Next month"
                pressScale={0.9}
                hitSlop={10}
                style={[themed($navButton), atCurrentMonth && $navDisabled]}>
                <Text text="›" size="h3" style={themed($navGlyph)} />
              </AnimatedPressable>
            </View>

            <MoodCalendarGrid
              month={month}
              moodByDate={moodByDate}
              onSelectDate={handleSelectDate}
            />
          </Card>
        </FadeInView>

        {monthEntries.length > 0 ? (
          <FadeInView index={1}>
            <Card variant="outlined" elevation="none">
              <View style={themed($summaryRow)}>
                <View style={themed($summaryItem)}>
                  <Text preset="overline" text="Days logged" />
                  <Text
                    text={String(monthEntries.length)}
                    preset="subheading"
                  />
                </View>
                <View style={themed($divider)} />
                <View style={themed($summaryItem)}>
                  <Text preset="overline" text="Month average" />
                  <Text
                    text={monthAverage.toFixed(1)}
                    preset="subheading"
                    style={{
                      color:
                        theme.colors.moodScale[
                          Math.min(4, Math.max(0, Math.round(monthAverage) - 1))
                        ],
                    }}
                  />
                </View>
              </View>
            </Card>
          </FadeInView>
        ) : null}

        <FadeInView index={2}>
          <Text
            preset="caption"
            text="Tap any past day to log or edit it."
            style={themed($hint)}
          />
        </FadeInView>
      </View>
    </Screen>
  );
});

const $content: ThemedStyle<ViewStyle> = () => ({
  paddingBottom: 0,
});

const $body: ThemedStyle<ViewStyle> = theme => ({
  paddingHorizontal: theme.spacing.sm,
  paddingBottom: theme.spacing.xxl,
  gap: theme.spacing.sm,
  marginTop: -theme.spacing.md,
});

const $monthRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: theme.spacing.sm,
});

const $navButton: ThemedStyle<ViewStyle> = theme => ({
  width: 36,
  height: 36,
  borderRadius: theme.radius.pill,
  backgroundColor: theme.colors.sunken,
  alignItems: 'center',
  justifyContent: 'center',
});

const $navDisabled: ViewStyle = {
  opacity: 0.35,
};

const $navGlyph: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.tint,
  lineHeight: 28,
});

const $summaryRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.sm,
});

const $summaryItem: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
  gap: 2,
});

const $divider: ThemedStyle<ViewStyle> = theme => ({
  width: 1,
  height: 32,
  backgroundColor: theme.colors.border,
});

const $hint: ThemedStyle<TextStyle> = () => ({
  textAlign: 'center',
});
