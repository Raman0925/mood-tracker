import {useNavigation} from '@react-navigation/native';
import {observer} from 'mobx-react-lite';
import {TextStyle, View, ViewStyle} from 'react-native';
import {Button, Card, MoodEntryCard, Screen, Text} from '../components';
import {MOOD_LABELS} from '../components/mood/MoodScorePicker';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {resolveTagLabel} from '../models/tags';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';
import type {RootNavigationProp} from '../navigators/AppStackParamList';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export const HomeScreen = observer(function HomeScreen() {
  const {themed} = useAppTheme();
  const navigation = useNavigation<RootNavigationProp>();

  const todayEntry = moodStore.todayEntry;
  const streak = moodStore.currentStreak;
  const name = settingsStore.displayName;

  return (
    <Screen preset="scroll" style={themed($container)}>
      <Text
        preset="heading"
        text={`${greeting()}${name ? `, ${name}` : ''}`}
        style={themed($greeting)}
      />

      {todayEntry ? (
        <View style={themed($section)}>
          <MoodEntryCard
            moodScore={todayEntry.moodScore}
            moodLabel={MOOD_LABELS[todayEntry.moodScore - 1]}
            dateLabel="Today"
            note={todayEntry.note || undefined}
            tagLabels={todayEntry.tags.map(id =>
              resolveTagLabel(id, [...settingsStore.customTags]),
            )}
            onPress={() =>
              navigation.navigate('EntryForm', {
                mode: 'edit',
                entryId: todayEntry.id,
              })
            }
          />
        </View>
      ) : (
        <Card style={themed($ctaCard)}>
          <Text
            preset="subheading"
            text="How are you feeling today?"
            style={themed($ctaTitle)}
          />
          <Text
            text="Takes about ten seconds."
            style={themed($ctaSubtitle)}
          />
          <Button
            label="Log today's mood"
            onPress={() => navigation.navigate('EntryForm', {mode: 'add'})}
            style={themed($ctaButton)}
          />
        </Card>
      )}

      {streak > 0 ? (
        <Text
          text={`${streak} day streak`}
          weight="medium"
          style={themed($streak)}
        />
      ) : null}
    </Screen>
  );
});

const $container: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  padding: theme.spacing.sm,
  gap: theme.spacing.md,
});

const $greeting: ThemedStyle<TextStyle> = theme => ({
  marginTop: theme.spacing.sm,
});

const $section: ThemedStyle<ViewStyle> = () => ({});

const $ctaCard: ThemedStyle<ViewStyle> = theme => ({
  alignItems: 'center',
  gap: theme.spacing.xxs,
  paddingVertical: theme.spacing.lg,
});

const $ctaTitle: ThemedStyle<TextStyle> = () => ({
  textAlign: 'center',
});

const $ctaSubtitle: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
  marginBottom: theme.spacing.xs,
});

const $ctaButton: ThemedStyle<ViewStyle> = theme => ({
  marginTop: theme.spacing.xs,
  paddingHorizontal: theme.spacing.lg,
});

const $streak: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.accentWarm,
  textAlign: 'center',
});
