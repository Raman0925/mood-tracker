import {useNavigation} from '@react-navigation/native';
import {observer} from 'mobx-react-lite';
import {format, subDays} from 'date-fns';
import {TextStyle, View, ViewStyle} from 'react-native';
import {
  Button,
  Card,
  FadeInView,
  HeroHeader,
  MoodEntryCard,
  MoodScorePicker,
  Screen,
  SectionHeader,
  Sparkline,
  StreakPill,
  Text,
} from '../components';
import {MOOD_LABELS} from '../components/mood/MoodScorePicker';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {resolveTagLabel} from '../models/tags';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';
import type {RootNavigationProp} from '../navigators/AppStackParamList';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

/** Seven trailing days of scores, for the sparkline. Gaps carry the last value. */
function recentScores(): number[] {
  const byDay = new Map<string, number>();
  for (const entry of moodStore.activeEntries) {
    byDay.set(format(new Date(entry.loggedAt), 'yyyy-MM-dd'), entry.moodScore);
  }

  const values: number[] = [];
  let last = 3;
  for (let offset = 6; offset >= 0; offset--) {
    const key = format(subDays(new Date(), offset), 'yyyy-MM-dd');
    last = byDay.get(key) ?? last;
    values.push(last);
  }
  return values;
}

/**
 * Home.
 *
 * The screen is built around one question and one answer. If today isn't
 * logged, the mood arc is placed *inline* rather than behind a button — a
 * one-tap log from the home screen is the difference between a habit that
 * sticks and one that doesn't. If today is logged, that same space becomes a
 * featured card showing what was written, so the screen always has a clear
 * primary object rather than an empty state pretending to be content.
 */
export const HomeScreen = observer(function HomeScreen() {
  const {themed} = useAppTheme();
  const navigation = useNavigation<RootNavigationProp>();

  const todayEntry = moodStore.todayEntry;
  const streak = moodStore.currentStreak;
  const name = settingsStore.displayName;
  const entryCount = moodStore.activeEntries.length;

  const recent = [...moodStore.activeEntries]
    .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime())
    .filter(entry => entry.id !== todayEntry?.id)
    .slice(0, 3);

  const customTags = [...settingsStore.customTags];

  function logMood(score: number) {
    navigation.navigate('EntryForm', {mode: 'add', score});
  }

  return (
    <Screen preset="scroll" contentContainerStyle={themed($content)}>
      <HeroHeader
        eyebrow={format(new Date(), 'EEEE, MMMM d')}
        title={`${greeting()}${name ? `, ${name}` : ''}`}
        subtitle={
          todayEntry
            ? 'Today is logged. Nothing else needed.'
            : 'How are you feeling today?'
        }
        trailing={<StreakPill days={streak} onWash />}
        tall
      />

      <View style={themed($body)}>
        {todayEntry ? (
          <View style={themed($overlap)}>
            <MoodEntryCard
              moodScore={todayEntry.moodScore}
              moodLabel={MOOD_LABELS[todayEntry.moodScore - 1]}
              dateLabel="Today"
              note={todayEntry.note || undefined}
              tagLabels={todayEntry.tags.map(id =>
                resolveTagLabel(id, customTags),
              )}
              featured
              onPress={() =>
                navigation.navigate('EntryForm', {
                  mode: 'edit',
                  entryId: todayEntry.id,
                })
              }
            />
          </View>
        ) : (
          <FadeInView style={themed($overlap)}>
            <Card variant="glass" elevation="lg">
              <Text
                preset="subheading"
                text="Take ten seconds"
                style={themed($ctaTitle)}
              />
              <Text
                preset="caption"
                text="Pick the one that fits. You can add a note after."
                style={themed($ctaSubtitle)}
              />
              <MoodScorePicker
                value={null}
                onChange={logMood}
                style={themed($picker)}
              />
            </Card>
          </FadeInView>
        )}

        {entryCount >= 3 ? (
          <FadeInView index={1}>
            <Card variant="outlined" elevation="none">
              <View style={themed($pulseRow)}>
                <View style={themed($pulseCopy)}>
                  <Text preset="overline" text="Last 7 days" />
                  <Text
                    text={`${entryCount} ${
                      entryCount === 1 ? 'day' : 'days'
                    } logged in total`}
                    preset="caption"
                  />
                </View>
                <Sparkline values={recentScores()} />
              </View>
            </Card>
          </FadeInView>
        ) : null}

        {recent.length > 0 ? (
          <FadeInView index={2} style={themed($section)}>
            <SectionHeader
              title="Recently"
              actionLabel="See all"
              onActionPress={() =>
                navigation.navigate('MainTabs', {screen: 'History'})
              }
            />
            {recent.map((entry, index) => (
              <MoodEntryCard
                key={entry.id}
                index={index + 3}
                moodScore={entry.moodScore}
                moodLabel={MOOD_LABELS[entry.moodScore - 1]}
                dateLabel={format(new Date(entry.loggedAt), 'EEE, MMM d')}
                note={entry.note || undefined}
                tagLabels={entry.tags.map(id => resolveTagLabel(id, customTags))}
                onPress={() =>
                  navigation.navigate('EntryDetail', {entryId: entry.id})
                }
              />
            ))}
          </FadeInView>
        ) : null}

        {todayEntry ? null : (
          <FadeInView index={3}>
            <Button
              label="Log with a note"
              variant="secondary"
              fullWidth
              onPress={() => navigation.navigate('EntryForm', {mode: 'add'})}
            />
          </FadeInView>
        )}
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
});

/**
 * Pulls the primary card up into the gradient. The overlap is what makes the
 * header read as a layer behind the content rather than a banner above it.
 */
const $overlap: ThemedStyle<ViewStyle> = theme => ({
  marginTop: -theme.spacing.md,
});

const $section: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.xs,
  marginTop: theme.spacing.xs,
});

const $pulseRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing.sm,
});

const $pulseCopy: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
  gap: 2,
});

const $ctaTitle: ThemedStyle<TextStyle> = () => ({
  textAlign: 'center',
});

const $ctaSubtitle: ThemedStyle<TextStyle> = theme => ({
  textAlign: 'center',
  marginTop: theme.spacing.xxxs,
});

const $picker: ThemedStyle<ViewStyle> = theme => ({
  marginTop: theme.spacing.sm,
});
