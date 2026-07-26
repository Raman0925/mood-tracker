import {useEffect} from 'react';
import {Alert, TextStyle, View, ViewStyle} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {observer} from 'mobx-react-lite';
import {format} from 'date-fns';
import {Button, Card, Header, Screen, TagChip, Text} from '../components';
import {MOOD_LABELS} from '../components/mood/MoodScorePicker';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {resolveTagLabel} from '../models/tags';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';
import type {AppStackParamList, RootNavigationProp} from '../navigators/AppStackParamList';

type Props = NativeStackScreenProps<AppStackParamList, 'EntryDetail'>;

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

  const dotColor = theme.colors.moodScale[entry.moodScore - 1];
  const tagLabels = entry.tags.map(id =>
    resolveTagLabel(id, [...settingsStore.customTags]),
  );

  function handleDelete() {
    Alert.alert('Delete entry?', 'This entry will be removed from your history.', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          moodStore.softDeleteEntry(entry!.id);
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <Screen preset="scroll" style={themed($container)}>
      <Header
        leftIcon={<Text text="Back" />}
        onLeftPress={() => navigation.goBack()}
        rightIcon={<Text text="Edit" weight="medium" />}
        onRightPress={() =>
          navigation.navigate('EntryForm', {mode: 'edit', entryId: entry.id})
        }
      />

      <Card style={themed($card)}>
        <View style={themed($moodRow)}>
          <View style={[$dot, {backgroundColor: dotColor}]} />
          <Text preset="subheading" text={MOOD_LABELS[entry.moodScore - 1]} />
        </View>
        <Text
          text={format(new Date(entry.loggedAt), 'EEEE, MMMM d, yyyy')}
          style={themed($date)}
        />

        {entry.note ? (
          <Text text={entry.note} style={themed($note)} />
        ) : null}

        {tagLabels.length > 0 ? (
          <View style={themed($tagRow)}>
            {tagLabels.map(label => (
              <TagChip key={label} label={label} />
            ))}
          </View>
        ) : null}
      </Card>

      <Button
        label="Delete entry"
        variant="ghost"
        onPress={handleDelete}
        textStyle={themed($deleteText)}
      />
    </Screen>
  );
});

const $container: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  padding: theme.spacing.sm,
  gap: theme.spacing.md,
});

const $card: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.xs,
});

const $moodRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.xxs,
});

const $dot: ViewStyle = {
  width: 16,
  height: 16,
  borderRadius: 8,
};

const $date: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textDim,
});

const $note: ThemedStyle<TextStyle> = theme => ({
  marginTop: theme.spacing.xxs,
});

const $tagRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: theme.spacing.xxxs,
  marginTop: theme.spacing.xs,
});

const $deleteText: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.error,
});
