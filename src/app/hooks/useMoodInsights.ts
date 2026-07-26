import {useMemo} from 'react';
import {moodStore} from '../models/MoodStore';
import {
  InsightEntry,
  averageByTag,
  averageByWeekday,
  rollingAverage,
  trendDirection,
} from '../utils/insights';

export interface MoodInsights {
  entryCount: number;
  rollingAverage7d: number;
  rollingAverage30d: number;
  trend: 'up' | 'down' | 'flat';
  averageByTag: Record<string, number>;
  averageByWeekday: Record<string, number>;
}

/** Derives Tier 1 insights from the current mood entries via `mobx-react-lite` reactivity. */
export function useMoodInsights(): MoodInsights {
  const entries: InsightEntry[] = moodStore.activeEntries.map(entry => ({
    moodScore: entry.moodScore,
    tags: [...entry.tags],
    loggedAt: entry.loggedAt,
    deletedAt: entry.deletedAt,
  }));

  return useMemo(
    () => ({
      entryCount: entries.length,
      rollingAverage7d: rollingAverage(entries, 7),
      rollingAverage30d: rollingAverage(entries, 30),
      trend: trendDirection(entries),
      averageByTag: averageByTag(entries),
      averageByWeekday: averageByWeekday(entries),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(entries)],
  );
}
