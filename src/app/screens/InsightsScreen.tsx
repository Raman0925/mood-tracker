import {observer} from 'mobx-react-lite';
import {eachDayOfInterval, format, isSameDay, subDays} from 'date-fns';
import {View, ViewStyle} from 'react-native';
import {
  EmptyState,
  Screen,
  StatCard,
  TagCorrelationList,
  Text,
  TrendChart,
} from '../components';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {resolveTagLabel} from '../models/tags';
import {useMoodInsights} from '../hooks/useMoodInsights';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';

const TREND_COPY = {
  up: 'Trending up',
  down: 'Trending down',
  flat: 'Holding steady',
} as const;

export const InsightsScreen = observer(function InsightsScreen() {
  const {themed} = useAppTheme();
  const insights = useMoodInsights();
  const minEntries = settingsStore.minEntriesForInsights;

  if (insights.entryCount < minEntries) {
    return (
      <Screen preset="fixed" style={themed($container)}>
        <EmptyState
          title="Insights are still gathering"
          description={`Log ${minEntries - insights.entryCount} more day${
            minEntries - insights.entryCount === 1 ? '' : 's'
          } to see your patterns.`}
        />
      </Screen>
    );
  }

  const days = eachDayOfInterval({start: subDays(new Date(), 13), end: new Date()});
  const points = days.map(day => {
    const dayEntry = moodStore.activeEntries.find(entry =>
      isSameDay(new Date(entry.loggedAt), day),
    );
    return {label: format(day, 'd'), score: dayEntry?.moodScore ?? null};
  });

  const customTags = [...settingsStore.customTags];
  const tagItems = Object.entries(insights.averageByTag)
    .map(([id, average]) => ({tagLabel: resolveTagLabel(id, customTags), average}))
    .sort((a, b) => b.average - a.average);

  return (
    <Screen preset="scroll" style={themed($container)}>
      <Text preset="heading" text="Insights" />

      <View style={themed($statRow)}>
        <StatCard label="Last 7 days" value={insights.rollingAverage7d.toFixed(1)} />
        <StatCard label="Last 30 days" value={insights.rollingAverage30d.toFixed(1)} />
        <StatCard label="Trend" value={TREND_COPY[insights.trend]} />
      </View>

      <View style={themed($section)}>
        <Text preset="subheading" text="Last 14 days" />
        <TrendChart points={points} />
      </View>

      {tagItems.length > 0 ? (
        <View style={themed($section)}>
          <Text preset="subheading" text="By tag" />
          <TagCorrelationList items={tagItems} />
        </View>
      ) : null}
    </Screen>
  );
});

const $container: ThemedStyle<ViewStyle> = theme => ({
  flex: 1,
  padding: theme.spacing.sm,
  gap: theme.spacing.md,
});

const $statRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  gap: theme.spacing.xs,
});

const $section: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.xs,
});
