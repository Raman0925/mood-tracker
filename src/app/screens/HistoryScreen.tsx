import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {observer} from 'mobx-react-lite';
import {format, isThisWeek, isToday, isYesterday} from 'date-fns';
import {SectionList, View, ViewStyle} from 'react-native';
import {
  EmptyState,
  HeroHeader,
  MoodEntryCard,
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
import type {RootNavigationProp} from '../navigators/AppStackParamList';

interface HistoryEntry {
  id: string;
  moodScore: number;
  loggedAt: string;
  note: string;
  tags: string[];
}

/** Relative buckets read faster than raw dates when scanning recent history. */
function bucketFor(date: Date): string {
  if (isToday(date)) {
    return 'Today';
  }
  if (isYesterday(date)) {
    return 'Yesterday';
  }
  if (isThisWeek(date)) {
    return 'This week';
  }
  return format(date, 'MMMM yyyy');
}

/**
 * History.
 *
 * Grouped into relative sections with sticky headers rather than presented as
 * one flat list. A mood journal is read by recency — "how has this week been"
 * is a far more common question than "what happened on the 14th" — and sticky
 * headers keep the answer to "when am I looking at" on screen during a long
 * scroll back through months.
 */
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

  const sections: {title: string; data: HistoryEntry[]}[] = [];
  for (const entry of filtered) {
    const title = bucketFor(new Date(entry.loggedAt));
    const last = sections[sections.length - 1];
    const plain: HistoryEntry = {
      id: entry.id,
      moodScore: entry.moodScore,
      loggedAt: entry.loggedAt,
      note: entry.note,
      tags: [...entry.tags],
    };
    if (last && last.title === title) {
      last.data.push(plain);
    } else {
      sections.push({title, data: [plain]});
    }
  }

  return (
    <Screen preset="fixed">
      <HeroHeader
        eyebrow={`${sorted.length} ${sorted.length === 1 ? 'entry' : 'entries'}`}
        title="History"
        subtitle={
          activeTagFilter
            ? `Filtered by ${resolveTagLabel(activeTagFilter, customTags)}`
            : undefined
        }
      />

      {filterTags.length > 0 ? (
        <View style={themed($filterRow)}>
          {filterTags.map(tag => (
            <TagChip
              key={tag.id}
              label={tag.label}
              selected={activeTagFilter === tag.id}
              onPress={() =>
                setActiveTagFilter(current =>
                  current === tag.id ? null : tag.id,
                )
              }
            />
          ))}
        </View>
      ) : null}

      <SectionList
        sections={sections}
        keyExtractor={entry => entry.id}
        stickySectionHeadersEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={themed($listContent)}
        renderSectionHeader={({section}) => (
          <View style={themed($sectionHeader)}>
            <Text preset="overline" text={section.title} />
          </View>
        )}
        renderItem={({item, index}) => (
          <View style={themed($itemWrap)}>
            <MoodEntryCard
              index={index}
              moodScore={item.moodScore}
              moodLabel={MOOD_LABELS[item.moodScore - 1]}
              dateLabel={format(new Date(item.loggedAt), 'EEE, MMM d')}
              note={item.note || undefined}
              tagLabels={item.tags.map(id => resolveTagLabel(id, customTags))}
              onPress={() =>
                navigation.navigate('EntryDetail', {entryId: item.id})
              }
            />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            title={activeTagFilter ? 'Nothing with that tag' : 'No entries yet'}
            description={
              activeTagFilter
                ? 'Try clearing the filter.'
                : 'Days you log will collect here.'
            }
            glyph="◌"
          />
        }
      />
    </Screen>
  );
});

const $filterRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: theme.spacing.xxs,
  paddingHorizontal: theme.spacing.sm,
  paddingTop: theme.spacing.ssm,
});

const $listContent: ThemedStyle<ViewStyle> = theme => ({
  paddingHorizontal: theme.spacing.sm,
  paddingTop: theme.spacing.xs,
  paddingBottom: theme.spacing.xxl,
});

// Opaque, full-bleed background so rows scroll cleanly beneath the sticky
// header instead of showing through it.
const $sectionHeader: ThemedStyle<ViewStyle> = theme => ({
  backgroundColor: theme.colors.background,
  paddingTop: theme.spacing.ssm,
  paddingBottom: theme.spacing.xxs,
});

const $itemWrap: ThemedStyle<ViewStyle> = theme => ({
  marginBottom: theme.spacing.xs,
});
