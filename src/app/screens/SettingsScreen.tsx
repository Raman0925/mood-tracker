import {useState} from 'react';
import {Alert, Share, Switch, TextStyle, View, ViewStyle} from 'react-native';
import {observer} from 'mobx-react-lite';
import {getSnapshot} from 'mobx-state-tree';
import {Button, Card, Screen, Text, TextField} from '../components';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {useNotificationPermission} from '../hooks/useNotificationPermission';
import {cancelReminder, scheduleDailyReminder} from '../utils/notifications';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const SettingsScreen = observer(function SettingsScreen() {
  const {themed} = useAppTheme();
  const {requestPermission} = useNotificationPermission();
  const [nameDraft, setNameDraft] = useState(settingsStore.displayName ?? '');
  const [timeDraft, setTimeDraft] = useState(settingsStore.reminderTime);

  async function handleToggleReminder(enabled: boolean) {
    settingsStore.setReminderEnabled(enabled);
    if (enabled) {
      await requestPermission();
      await scheduleDailyReminder(settingsStore.reminderTime);
    } else {
      await cancelReminder();
    }
  }

  function handleCommitTime() {
    if (!TIME_PATTERN.test(timeDraft)) {
      setTimeDraft(settingsStore.reminderTime);
      return;
    }
    settingsStore.setReminderTime(timeDraft);
    if (settingsStore.reminderEnabled) {
      scheduleDailyReminder(timeDraft);
    }
  }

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
        <View style={themed($row)}>
          <Text text="Daily reminder" weight="medium" style={themed($rowLabel)} />
          <Switch
            value={settingsStore.reminderEnabled}
            onValueChange={handleToggleReminder}
          />
        </View>
        {settingsStore.reminderEnabled ? (
          <TextField
            label="Reminder time"
            placeholder="20:00"
            value={timeDraft}
            onChangeText={setTimeDraft}
            onBlur={handleCommitTime}
            keyboardType="numbers-and-punctuation"
          />
        ) : null}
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

const $row: ThemedStyle<ViewStyle> = () => ({
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
});

const $rowLabel: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
});

const $deleteText: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.error,
});
