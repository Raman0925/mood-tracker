import {useMemo, useState} from 'react';
import {Controller, useForm} from 'react-hook-form';
import {useNavigation, useRoute} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {observer} from 'mobx-react-lite';
import {format} from 'date-fns';
import {TextStyle, View, ViewStyle} from 'react-native';
import {
  Button,
  Card,
  FadeInView,
  Header,
  MoodScorePicker,
  Screen,
  SectionHeader,
  TagSelector,
  Text,
  TextField,
} from '../components';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {allTags, slugifyTagLabel} from '../models/tags';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';
import type {
  AppStackParamList,
  RootNavigationProp,
} from '../navigators/AppStackParamList';

type Props = NativeStackScreenProps<AppStackParamList, 'EntryForm'>;

interface FormValues {
  moodScore: number | null;
  note: string;
  tags: string[];
}

const NOTE_MAX_LENGTH = 500;

/**
 * The log/edit form.
 *
 * Ordered by cost to the user: the mood arc first (one tap, always answered),
 * then tags (optional, cheap), then the note (optional, expensive). Everything
 * below the arc is genuinely skippable, and the Save affordance stays live from
 * the moment a score is picked — a journal that demands a paragraph is a
 * journal nobody fills in on a bad day.
 */
export const EntryFormScreen = observer(function EntryFormScreen() {
  const navigation = useNavigation<RootNavigationProp>();
  const route = useRoute<Props['route']>();
  const {themed} = useAppTheme();
  const [newTagLabel, setNewTagLabel] = useState('');

  const mode = route.params?.mode ?? 'add';
  const entryId = route.params?.entryId;
  const existing = entryId
    ? moodStore.entries.find(entry => entry.id === entryId)
    : undefined;

  const {control, handleSubmit, watch, setValue, formState} =
    useForm<FormValues>({
      defaultValues: {
        moodScore: existing?.moodScore ?? route.params?.score ?? null,
        note: existing?.note ?? '',
        tags: existing ? [...existing.tags] : [],
      },
    });

  const selectedTags = watch('tags');
  const moodScore = watch('moodScore');

  const tags = useMemo(
    () => allTags([...settingsStore.customTags]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settingsStore.customTags.length],
  );

  const dateLabel = format(
    existing ? new Date(existing.loggedAt) : new Date(route.params?.date ?? Date.now()),
    'EEEE, MMMM d',
  );

  const onSubmit = handleSubmit(values => {
    if (values.moodScore == null) {
      return;
    }
    if (mode === 'edit' && existing) {
      moodStore.updateEntry(existing.id, {
        moodScore: values.moodScore,
        note: values.note,
        tags: values.tags,
      });
    } else {
      moodStore.addEntry({
        moodScore: values.moodScore,
        note: values.note,
        tags: values.tags,
        loggedAt: route.params?.date,
      });
    }
    navigation.goBack();
  });

  function addCustomTag() {
    const label = newTagLabel.trim();
    if (!label) {
      return;
    }
    const id = slugifyTagLabel(label);
    if (!id) {
      return;
    }
    settingsStore.addCustomTag(id, label);
    if (!selectedTags.includes(id)) {
      setValue('tags', [...selectedTags, id]);
    }
    setNewTagLabel('');
  }

  return (
    <Screen preset="scroll" contentContainerStyle={themed($content)}>
      <Header
        title={mode === 'edit' ? 'Edit entry' : 'Log mood'}
        leftIcon={<Text text="Cancel" dim />}
        onLeftPress={() => navigation.goBack()}
      />

      <View style={themed($container)}>
        <FadeInView>
          <Card variant="glass" elevation="lg">
            <Text preset="overline" text={dateLabel} style={themed($center)} />
            <Controller
              control={control}
              name="moodScore"
              rules={{required: true}}
              render={({field}) => (
                <MoodScorePicker
                  value={field.value}
                  onChange={field.onChange}
                  style={themed($picker)}
                />
              )}
            />
          </Card>
          {formState.errors.moodScore ? (
            <Text
              preset="caption"
              text="Pick how you're feeling to save this entry."
              style={themed($error)}
            />
          ) : null}
        </FadeInView>

        <FadeInView index={1} style={themed($section)}>
          <SectionHeader
            title="What was going on?"
            caption="Optional — tags are what make the insights work."
          />
          <Controller
            control={control}
            name="tags"
            render={({field}) => (
              <TagSelector
                tags={tags}
                selectedIds={field.value}
                onToggle={id =>
                  field.onChange(
                    field.value.includes(id)
                      ? field.value.filter(tag => tag !== id)
                      : [...field.value, id],
                  )
                }
              />
            )}
          />
          <View style={themed($addTagRow)}>
            <TextField
              placeholder="Add your own"
              value={newTagLabel}
              onChangeText={setNewTagLabel}
              onSubmitEditing={addCustomTag}
              returnKeyType="done"
              containerStyle={themed($addTagInput)}
            />
            <Button
              label="Add"
              variant="secondary"
              size="sm"
              onPress={addCustomTag}
              disabled={!newTagLabel.trim()}
            />
          </View>
        </FadeInView>

        <FadeInView index={2} style={themed($section)}>
          <SectionHeader title="Anything else?" />
          <Controller
            control={control}
            name="note"
            render={({field}) => (
              <TextField
                placeholder="A sentence is plenty."
                value={field.value}
                onChangeText={field.onChange}
                multiline
                maxLength={NOTE_MAX_LENGTH}
                showCounter
                style={themed($noteInput)}
              />
            )}
          />
        </FadeInView>

        <FadeInView index={3}>
          <Button
            label={mode === 'edit' ? 'Save changes' : 'Save entry'}
            size="lg"
            fullWidth
            disabled={moodScore == null}
            onPress={onSubmit}
          />
        </FadeInView>
      </View>
    </Screen>
  );
});

const $content: ThemedStyle<ViewStyle> = () => ({
  paddingBottom: 0,
});

const $container: ThemedStyle<ViewStyle> = theme => ({
  paddingHorizontal: theme.spacing.sm,
  paddingBottom: theme.spacing.xxl,
  gap: theme.spacing.md,
});

const $section: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.ssm,
});

const $center: ThemedStyle<TextStyle> = () => ({
  textAlign: 'center',
});

const $picker: ThemedStyle<ViewStyle> = theme => ({
  marginTop: theme.spacing.ssm,
});

const $error: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.error,
  marginTop: theme.spacing.xs,
  textAlign: 'center',
});

const $addTagRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'flex-start',
  gap: theme.spacing.xs,
});

const $addTagInput: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
});

const $noteInput: ThemedStyle<TextStyle> = () => ({
  minHeight: 112,
  textAlignVertical: 'top',
});
