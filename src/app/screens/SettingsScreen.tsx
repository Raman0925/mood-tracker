import {useState} from 'react';
import {Alert, Share, TextStyle, View, ViewStyle} from 'react-native';
import {observer} from 'mobx-react-lite';
import {getSnapshot} from 'mobx-state-tree';
import {
  AnimatedPressable,
  Button,
  Card,
  FadeInView,
  HeroHeader,
  Screen,
  SectionHeader,
  Text,
  TextField,
} from '../components';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {getAppVersion} from '../config/appVersion';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemeContexts} from '../theme';
import type {ThemedStyle} from '../theme';

const THEME_OPTIONS: {label: string; value: ThemeContexts}[] = [
  {label: 'System', value: undefined},
  {label: 'Light', value: 'light'},
  {label: 'Dark', value: 'dark'},
];

/**
 * Settings.
 *
 * Grouped into cards by concern, with destructive actions isolated at the
 * bottom in their own container. Export sits above delete deliberately: if
 * someone has navigated here intending to wipe their data, the option to take
 * it with them first should be the thing they read on the way.
 */
export const SettingsScreen = observer(function SettingsScreen() {
  const {themed, theme, themeOverride, setThemeContextOverride} = useAppTheme();
  const [nameDraft, setNameDraft] = useState(settingsStore.displayName ?? '');

  const entryCount = moodStore.activeEntries.length;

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
    <Screen preset="scroll" contentContainerStyle={themed($content)}>
      <HeroHeader
        eyebrow={`${entryCount} ${entryCount === 1 ? 'entry' : 'entries'} stored on this device`}
        title="Settings"
        tall
      />

      <View style={themed($body)}>
        <FadeInView>
          <Card variant="elevated" elevation="sm">
            <TextField
              label="Display name"
              placeholder="What should we call you?"
              value={nameDraft}
              onChangeText={setNameDraft}
              helper="Used in the greeting on Home. Never leaves your device."
              onBlur={() =>
                settingsStore.setDisplayName(nameDraft.trim() || null)
              }
            />
          </Card>
        </FadeInView>

        <FadeInView index={1} style={themed($section)}>
          <SectionHeader title="Appearance" />
          <Card variant="elevated" elevation="sm">
            <View style={themed($segmented)}>
              {THEME_OPTIONS.map(option => {
                const selected = themeOverride === option.value;
                return (
                  <AnimatedPressable
                    key={option.label}
                    onPress={() => setThemeContextOverride(option.value)}
                    accessibilityRole="radio"
                    accessibilityState={{selected}}
                    accessibilityLabel={`${option.label} theme`}
                    pressScale={0.96}
                    style={[
                      themed($segment),
                      selected && {backgroundColor: theme.colors.tint},
                    ]}>
                    <Text
                      text={option.label}
                      size="caption"
                      weight="semibold"
                      style={
                        selected ? themed($segmentTextOn) : themed($segmentText)
                      }
                    />
                  </AnimatedPressable>
                );
              })}
            </View>
          </Card>
        </FadeInView>

        <FadeInView index={2} style={themed($section)}>
          <SectionHeader
            title="Your data"
            caption="Everything lives on this device. Nothing is uploaded."
          />
          <Card variant="elevated" elevation="sm" style={themed($stack)}>
            <Button
              label="Export entries"
              variant="secondary"
              fullWidth
              onPress={handleExport}
            />
            <Button
              label="Delete all entries"
              variant="ghost"
              fullWidth
              onPress={handleDeleteAll}
              textStyle={themed($deleteText)}
            />
          </Card>
        </FadeInView>

        <FadeInView index={3}>
          <Text
            preset="caption"
            text={`Mira v${getAppVersion()}`}
            style={themed($version)}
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

const $section: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.ssm,
});

const $stack: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.xs,
});

const $segmented: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  gap: theme.spacing.xxs,
  backgroundColor: theme.colors.sunken,
  borderRadius: theme.radius.md,
  padding: theme.spacing.xxxs,
});

const $segment: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  minHeight: 40,
  borderRadius: theme.radius.sm,
  alignItems: 'center',
  justifyContent: 'center',
});

const $segmentText: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textSecondary,
});

const $segmentTextOn: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.textInverse,
});

const $deleteText: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.error,
});

const $version: ThemedStyle<TextStyle> = () => ({
  textAlign: 'center',
});
