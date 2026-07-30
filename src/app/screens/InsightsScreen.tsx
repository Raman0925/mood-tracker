import {observer} from 'mobx-react-lite';
import {eachDayOfInterval, format, isSameDay, subDays} from 'date-fns';
import {TextStyle, View, ViewStyle} from 'react-native';
import {
  Card,
  EmptyState,
  FadeInView,
  HeroHeader,
  Screen,
  SectionHeader,
  StatCard,
  TagCorrelationList,
  Text,
  TrendChart,
  WeekdayRhythmChart,
} from '../components';
import {moodStore} from '../models/MoodStore';
import {settingsStore} from '../models/SettingsStore';
import {resolveTagLabel} from '../models/tags';
import {useMoodInsights} from '../hooks/useMoodInsights';
import {useAppTheme} from '../utils/useAppTheme';
import type {ThemedStyle} from '../theme';

const TREND_COPY = {
  up: 'Rising',
  down: 'Easing',
  flat: 'Steady',
} as const;

const TREND_DETAIL = {
  up: 'This week is running above last week.',
  down: 'This week is running below last week.',
  flat: 'This week looks much like last week.',
} as const;

/**
 * Insights.
 *
 * Deliberately gated behind a minimum number of entries. Showing an average
 * derived from two data points would be worse than showing nothing — it
 * invites the user to read a pattern into noise, in a domain where they're
 * primed to take it personally.
 *
 * Copy avoids evaluative language throughout: the trend is "Easing", never
 * "Down 12%". The numbers are the same; the framing is the product.
 */
export const InsightsScreen = observer(function InsightsScreen() {
  const {themed} = useAppTheme();
  const insights = useMoodInsights();
  const minEntries = settingsStore.minEntriesForInsights;

  if (insights.entryCount < minEntries) {
    const remaining = minEntries - insights.entryCount;
    return (
      <Screen preset="fixed">
        <HeroHeader
          eyebrow="Patterns"
          title="Insights"
          subtitle="Still gathering."
        />
        <View style={themed($emptyWrap)}>
          <EmptyState
            title="Not enough to say yet"
            description={`Log ${remaining} more day${
              remaining === 1 ? '' : 's'
            } and patterns start showing up here. Averages from a handful of entries aren't worth trusting.`}
            glyph="◔"
          />
        </View>
      </Screen>
    );
  }

  const days = eachDayOfInterval({
    start: subDays(new Date(), 13),
    end: new Date(),
  });

  const points = days.map(day => {
    const dayEntry = moodStore.activeEntries.find(entry =>
      isSameDay(new Date(entry.loggedAt), day),
    );
    return {label: format(day, 'd'), score: dayEntry?.moodScore ?? null};
  });

  const customTags = [...settingsStore.customTags];
  const tagItems = Object.entries(insights.averageByTag)
    .map(([id, average]) => ({
      tagLabel: resolveTagLabel(id, customTags),
      average,
    }))
    .sort((a, b) => b.average - a.average);

  const best = tagItems[0];
  const hardest = tagItems[tagItems.length - 1];

  return (
    <Screen preset="scroll" contentContainerStyle={themed($content)}>
      <HeroHeader
        eyebrow="Patterns"
        title="Insights"
        subtitle={TREND_DETAIL[insights.trend]}
        tall
      />

      <View style={themed($body)}>
        <View style={themed($statRow)}>
          <StatCard
            label="7 day avg"
            value={insights.rollingAverage7d.toFixed(1)}
            unit="/ 5"
            index={0}
          />
          <StatCard
            label="30 day avg"
            value={insights.rollingAverage30d.toFixed(1)}
            unit="/ 5"
            index={1}
          />
          <StatCard
            label="Trend"
            value={TREND_COPY[insights.trend]}
            trend={insights.trend}
            index={2}
          />
        </View>

        <FadeInView index={3} style={themed($section)}>
          <SectionHeader
            title="Last 14 days"
            caption="Gaps are days you didn't log."
          />
          <Card variant="elevated" elevation="sm">
            <TrendChart points={points} />
          </Card>
        </FadeInView>

        <FadeInView index={4} style={themed($section)}>
          <SectionHeader
            title="Your week"
            caption="Average mood by day of the week."
          />
          <Card variant="elevated" elevation="sm">
            <WeekdayRhythmChart averageByWeekday={insights.averageByWeekday} />
          </Card>
        </FadeInView>

        {tagItems.length > 0 ? (
          <FadeInView index={5} style={themed($section)}>
            <SectionHeader
              title="By tag"
              caption="Average mood on days carrying each tag."
            />
            <Card variant="elevated" elevation="sm">
              <TagCorrelationList items={tagItems} />
            </Card>
          </FadeInView>
        ) : null}

        {best && hardest && best.tagLabel !== hardest.tagLabel ? (
          <FadeInView index={6}>
            <Card variant="sunken" elevation="none">
              <Text preset="overline" text="Worth noticing" />
              <Text
                text={`Days tagged ${best.tagLabel} average ${best.average.toFixed(
                  1,
                )}, while ${hardest.tagLabel} days average ${hardest.average.toFixed(
                  1,
                )}.`}
                style={themed($noticeBody)}
              />
              <Text
                preset="caption"
                text="Correlation, not cause — but a place to look."
                style={themed($noticeFoot)}
              />
            </Card>
          </FadeInView>
        ) : null}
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
  gap: theme.spacing.md,
  marginTop: -theme.spacing.md,
});

const $statRow: ThemedStyle<ViewStyle> = theme => ({
  flexDirection: 'row',
  gap: theme.spacing.xs,
});

const $section: ThemedStyle<ViewStyle> = theme => ({
  gap: theme.spacing.ssm,
});

const $emptyWrap: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
  justifyContent: 'center',
});

const $noticeBody: ThemedStyle<TextStyle> = theme => ({
  marginTop: theme.spacing.xxs,
  color: theme.colors.textSecondary,
});

const $noticeFoot: ThemedStyle<TextStyle> = theme => ({
  marginTop: theme.spacing.xxs,
});
