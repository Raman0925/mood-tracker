import {useMemo, useState} from 'react';
import {Controller, useForm} from 'react-hook-form';
import {useNavigation, useRoute} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {observer} from 'mobx-react-lite';
import {TextStyle, View, ViewStyle} from 'react-native';
import {
  Button,
  Header,
  MoodScorePicker,
  Screen,
  TagSelector,
  Text,
  TextField,
} from '../components';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {allTags, slugifyTagLabel} from '../models/tags';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';
import type {AppStackParamList, RootNavigationProp} from '../navigators/AppStackParamList';

type Props = NativeStackScreenProps<AppStackParamList, 'EntryForm'>;

interface FormValues {
  moodScore: number | null;
  note: string;
  tags: string[];
}

const NOTE_MAX_LENGTH = 500;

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

  const {control, handleSubmit, watch, setValue, formState} = useForm<FormValues>({
    defaultValues: {
      moodScore: existing?.moodScore ?? null,
      note: existing?.note ?? '',
      tags: existing ? [...existing.tags] : [],
    },
  });

  const selectedTags = watch('tags');
  const tags = useMemo(
    () => allTags([...settingsStore.customTags]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [settingsStore.customTags.length],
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
    <Screen preset="scroll" style={themed($container)}>
      <Header
        title={mode === 'edit' ? 'Edit entry' : 'Log mood'}
        leftIcon={<Text text="Cancel" />}
        onLeftPress={() => navigation.goBack()}
        rightIcon={<Text text="Save" weight="medium" />}
        onRightPress={onSubmit}
      />

      <View style={themed($section)}>
        <Controller
          control={control}
          name="moodScore"
          rules={{required: true}}
          render={({field}) => (
            <MoodScorePicker value={field.value} onChange={field.onChange} />
          )}
        />
        {formState.errors.moodScore ? (
          <Text
            text="Pick how you're feeling to save this entry."
            style={themed($error)}
          />
        ) : null}
      </View>

      <View style={themed($section)}>
        <Text preset="formLabel" text="Tags" />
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
                    ? field.value.filter(t => t !== id)
                    : [...field.value, id],
                )
              }
            />
          )}
        />
        <View style={themed($addTagRow)}>
          <TextField
            placeholder="Add a tag"
            value={newTagLabel}
            onChangeText={setNewTagLabel}
            onSubmitEditing={addCustomTag}
            containerStyle={themed($addTagInput)}
          />
          <Button label="Add" variant="secondary" onPress={addCustomTag} />
        </View>
      </View>

      <View style={themed($section)}>
        <Controller
          control={control}
          name="note"
          render={({field}) => (
            <TextField
              label="Note"
              placeholder="Anything on your mind..."
              value={field.value}
              onChangeText={field.onChange}
              multiline
              maxLength={NOTE_MAX_LENGTH}
              style={themed($noteInput)}
            />
          )}
        />
      </View>
    </Screen>
  );
});

const $container: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  padding: theme.spacing.sm,
  gap: theme.spacing.md,
});

const $section: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.xs,
});

const $error: ThemedStyle<TextStyle> = theme => ({
  color: theme.colors.error,
});

const $addTagRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.xxs,
});

const $addTagInput: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
});

const $noteInput: ThemedStyle<ViewStyle> = () => ({
  minHeight: 96,
  textAlignVertical: 'top',
});
