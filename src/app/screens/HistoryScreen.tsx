import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {observer} from 'mobx-react-lite';
import {format} from 'date-fns';
import {FlatList, View, ViewStyle} from 'react-native';
import {EmptyState, MoodEntryCard, Screen, TagChip} from '../components';
import {MOOD_LABELS} from '../components/mood/MoodScorePicker';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {resolveTagLabel} from '../models/tags';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';
import type {RootNavigationProp} from '../navigators/AppStackParamList';

export const HistoryScreen = observer(function HistoryScreen() {
  const {themed} = useAppTheme();
  const navigation = useNavigation<RootNavigationProp>();
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);

  const customTags = [...settingsStore.customTags];
  const sorted = [...moodStore.activeEntries].sort(
    (a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime(),
  );

  // Not memoized: a count-keyed memo would miss tag changes on existing
  // entries (edit a tag without adding/removing an entry) and this screen
  // stays mounted across tab switches, so a stale cache would persist.
  const filterTagIds = new Set<string>();
  sorted.forEach(entry => entry.tags.forEach(id => filterTagIds.add(id)));
  const filterTags = Array.from(filterTagIds).map(id => ({
    id,
    label: resolveTagLabel(id, customTags),
  }));

  const filtered = activeTagFilter
    ? sorted.filter(entry => entry.tags.includes(activeTagFilter))
    : sorted;

  return (
    <Screen preset="fixed" style={themed($container)}>
      {filterTags.length > 0 ? (
        <View style={themed($filterRow)}>
          {filterTags.map(tag => (
            <TagChip
              key={tag.id}
              label={tag.label}
              selected={activeTagFilter === tag.id}
              onPress={() =>
                setActiveTagFilter(current => (current === tag.id ? null : tag.id))
              }
            />
          ))}
        </View>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={entry => entry.id}
        contentContainerStyle={themed($listContent)}
        renderItem={({item}) => (
          <MoodEntryCard
            moodScore={item.moodScore}
            moodLabel={MOOD_LABELS[item.moodScore - 1]}
            dateLabel={format(new Date(item.loggedAt), 'EEE, MMM d')}
            note={item.note || undefined}
            tagLabels={item.tags.map(id => resolveTagLabel(id, customTags))}
            onPress={() =>
              navigation.navigate('EntryDetail', {entryId: item.id})
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="No entries yet"
            description="Days you log will show up here."
          />
        }
      />
    </Screen>
  );
});

const $container: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  paddingTop: theme.spacing.sm,
});

const $filterRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: theme.spacing.xxs,
  paddingHorizontal: theme.spacing.sm,
  marginBottom: theme.spacing.xs,
});

const $listContent: ThemedStyle<ViewStyle> = theme => ({
  paddingHorizontal: theme.spacing.sm,
  paddingBottom: theme.spacing.xl,
  gap: theme.spacing.xs,
});
