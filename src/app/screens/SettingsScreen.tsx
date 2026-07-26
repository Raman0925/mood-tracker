import {useState} from 'react';
import {Alert, Share, TextStyle, ViewStyle} from 'react-native';
import {observer} from 'mobx-react-lite';
import {getSnapshot} from 'mobx-state-tree';
import {Button, Card, Screen, Text, TextField} from '../components';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';

export const SettingsScreen = observer(function SettingsScreen() {
  const {themed} = useAppTheme();
  const [nameDraft, setNameDraft] = useState(settingsStore.displayName ?? '');

  function handleExport() {
    const data = {
      entries: getSnapshot(moodStore).entries,
      exportedAt: new Date().toISOString(),
    };
    Share.share({message: JSON.stringify(data, null, 2)});
  }

  function handleDeleteAll() {
    Alert.alert(
      'Delete all entries?',
      'This permanently deletes every logged mood entry. This cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete everything',
          style: 'destructive',
          onPress: () => moodStore.clearAllEntries(),
        },
      ],
    );
  }

  return (
    <Screen preset="scroll" style={themed($container)}>
      <Text preset="heading" text="Settings" />

      <Card style={themed($card)}>
        <TextField
          label="Display name"
          placeholder="What should we call you?"
          value={nameDraft}
          onChangeText={setNameDraft}
          onBlur={() => settingsStore.setDisplayName(nameDraft.trim() || null)}
        />
      </Card>

      <Card style={themed($card)}>
        <Button label="Export data" variant="secondary" onPress={handleExport} />
        <Button
          label="Delete all entries"
          variant="ghost"
          onPress={handleDeleteAll}
          textStyle={themed($deleteText)}
        />
      </Card>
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

const $deleteText: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.error,
});
