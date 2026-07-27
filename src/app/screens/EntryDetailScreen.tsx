import {useEffect} from 'react';
import {Alert, TextStyle, View, ViewStyle} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {observer} from 'mobx-react-lite';
import {format} from 'date-fns';
import LinearGradient from 'react-native-linear-gradient';
import {
  Button,
  Card,
  FadeInView,
  Header,
  Screen,
  TagChip,
  Text,
} from '../components';
import {MOOD_LABELS} from '../components/mood/MoodScorePicker';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {resolveTagLabel} from '../models/tags';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';
import type {
  AppStackParamList,
  RootNavigationProp,
} from '../navigators/AppStackParamList';

type Props = NativeStackScreenProps<AppStackParamList, 'EntryDetail'>;

/**
 * A single entry, read-only.
 *
 * The mood colour takes over the whole hero panel here rather than appearing
 * as an accent. On a screen dedicated to one day, the colour *is* the content
 * — it should hit before any text is read. Delete stays a quiet ghost button
 * at the bottom: destructive, reversible-feeling actions shouldn't compete
 * visually with the entry itself.
 */
export const EntryDetailScreen = observer(function EntryDetailScreen() {
  const navigation = useNavigation<RootNavigationProp>();
  const route = useRoute<Props['route']>();
  const {themed, theme} = useAppTheme();

  const entry = moodStore.entries.find(
    candidate => candidate.id === route.params.entryId,
  );

  useEffect(() => {
    if (!entry) {
      navigation.goBack();
    }
  }, [entry, navigation]);

  if (!entry) {
    return null;
  }

  const moodIndex = Math.max(0, Math.min(4, entry.moodScore - 1));
  const moodColor = theme.colors.moodScale[moodIndex];
  const tagLabels = entry.tags.map(id =>
    resolveTagLabel(id, [...settingsStore.customTags]),
  );

  function handleDelete() {
    Alert.alert(
      'Delete entry?',
      'This entry will be removed from your history.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            moodStore.softDeleteEntry(entry!.id);
            navigation.goBack();
          },
        },
      ],
    );
  }

  return (
    <Screen preset="scroll" contentContainerStyle={themed($content)}>
      <Header
        leftIcon={<Text text="Back" dim />}
        onLeftPress={() => navigation.goBack()}
        rightIcon={<Text text="Edit" weight="semibold" />}
        onRightPress={() =>
          navigation.navigate('EntryForm', {mode: 'edit', entryId: entry.id})
        }
      />

      <View style={themed($body)}>
        <FadeInView>
          <LinearGradient
            colors={[moodColor, `${moodColor}CC`]}
            start={{x: 0, y: 0}}
            end={{x: 1, y: 1}}
            style={[themed($hero), theme.elevation('lg')]}>
            <Text
              preset="overline"
              text={format(new Date(entry.loggedAt), 'EEEE, MMMM d, yyyy')}
              style={themed($heroEyebrow)}
            />
            <Text
              preset="display"
              text={MOOD_LABELS[moodIndex]}
              style={themed($heroTitle)}
            />
            <Text
              text={`${entry.moodScore} of 5`}
              style={themed($heroEyebrow)}
            />
          </LinearGradient>
        </FadeInView>

        {entry.note ? (
          <FadeInView index={1}>
            <Card variant="elevated" elevation="sm">
              <Text preset="overline" text="Note" />
              <Text text={entry.note} style={themed($note)} />
            </Card>
          </FadeInView>
        ) : null}

        {tagLabels.length > 0 ? (
          <FadeInView index={2}>
            <Card variant="outlined" elevation="none">
              <Text preset="overline" text="Tags" />
              <View style={themed($tagRow)}>
                {tagLabels.map(label => (
                  <TagChip key={label} label={label} />
                ))}
              </View>
            </Card>
          </FadeInView>
        ) : null}

        <FadeInView index={3}>
          <Button
            label="Delete entry"
            variant="ghost"
            fullWidth
            onPress={handleDelete}
            textStyle={themed($deleteText)}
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
});

const $hero: ThemedStyle<ViewStyle> = theme => ({
  borderRadius: theme.radius.xl,
  padding: theme.spacing.md,
  gap: theme.spacing.xxs,
  minHeight: 168,
  justifyContent: 'flex-end',
});

const $heroTitle: ThemedStyle<TextStyle> = () => ({
  color: '#FFFFFF',
});

const $heroEyebrow: ThemedStyle<TextStyle> = () => ({
  color: 'rgba(255,255,255,0.82)',
});

const $note: ThemedStyle<TextStyle> = theme => ({
  marginTop: theme.spacing.xxs,
  color: theme.colors.textSecondary,
  lineHeight: 24,
});

const $tagRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: theme.spacing.xxs,
  marginTop: theme.spacing.xs,
});

const $deleteText: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.error,
});
