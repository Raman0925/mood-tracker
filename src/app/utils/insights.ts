import {
  differenceInCalendarDays,
  getDay,
  isSameDay,
  startOfDay,
  subDays,
} from 'date-fns';

/**
 * Plain-data shape insights operate on — deliberately decoupled from the
 * MST `MoodEntry` model so these functions are unit-testable with plain
 * arrays and never need a store instantiated.
 */
export interface InsightEntry {
  moodScore: number;
  tags: string[];
  loggedAt: string;
  deletedAt?: string | null;
}

const WEEKDAY_LABELS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

function activeOnly(entries: InsightEntry[]): InsightEntry[] {
  return entries.filter(entry => !entry.deletedAt);
}

function average(scores: number[]): number {
  if (scores.length === 0) {
    return 0;
  }
  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}

/** Average mood score over the trailing `days` days (inclusive of today). */
export function rollingAverage(entries: InsightEntry[], days: number): number {
  const since = startOfDay(subDays(new Date(), days - 1));
  const scores = activeOnly(entries)
    .filter(entry => new Date(entry.loggedAt) >= since)
    .map(entry => entry.moodScore);
  return average(scores);
}

/** Compares the last 7 days' average mood against the prior 7 days'. */
export function trendDirection(entries: InsightEntry[]): 'up' | 'down' | 'flat' {
  const active = activeOnly(entries);
  const now = new Date();
  const last7Start = startOfDay(subDays(now, 6));
  const prior7Start = startOfDay(subDays(now, 13));

  const last7 = active.filter(entry => new Date(entry.loggedAt) >= last7Start);
  const prior7 = active.filter(entry => {
    const loggedAt = new Date(entry.loggedAt);
    return loggedAt >= prior7Start && loggedAt < last7Start;
  });

  if (last7.length === 0 || prior7.length === 0) {
    return 'flat';
  }

  const delta =
    average(last7.map(entry => entry.moodScore)) -
    average(prior7.map(entry => entry.moodScore));

  const EPSILON = 0.15;
  if (delta > EPSILON) {
    return 'up';
  }
  if (delta < -EPSILON) {
    return 'down';
  }
  return 'flat';
}

/** Average mood score grouped by tag id, for entries carrying that tag. */
export function averageByTag(entries: InsightEntry[]): Record<string, number> {
  const scoresByTag: Record<string, number[]> = {};
  for (const entry of activeOnly(entries)) {
    for (const tag of entry.tags) {
      (scoresByTag[tag] ??= []).push(entry.moodScore);
    }
  }
  const result: Record<string, number> = {};
  for (const [tag, scores] of Object.entries(scoresByTag)) {
    result[tag] = average(scores);
  }
  return result;
}

/** Average mood score grouped by weekday name (`"Monday"`, etc). */
export function averageByWeekday(
  entries: InsightEntry[],
): Record<string, number> {
  const scoresByWeekday: Record<string, number[]> = {};
  for (const entry of activeOnly(entries)) {
    const label = WEEKDAY_LABELS[getDay(new Date(entry.loggedAt))];
    (scoresByWeekday[label] ??= []).push(entry.moodScore);
  }
  const result: Record<string, number> = {};
  for (const [label, scores] of Object.entries(scoresByWeekday)) {
    result[label] = average(scores);
  }
  return result;
}

/** Consecutive days (ending today or yesterday) with at least one entry. */
export function currentStreak(entries: InsightEntry[]): number {
  const active = activeOnly(entries);
  if (active.length === 0) {
    return 0;
  }

  const loggedDays = Array.from(
    new Set(active.map(entry => startOfDay(new Date(entry.loggedAt)).getTime())),
  )
    .map(time => new Date(time))
    .sort((a, b) => b.getTime() - a.getTime());

  const today = startOfDay(new Date());
  const mostRecent = loggedDays[0];

  // Streak is broken if the most recent entry isn't today or yesterday.
  if (differenceInCalendarDays(today, mostRecent) > 1) {
    return 0;
  }

  let streak = 1;
  for (let i = 1; i < loggedDays.length; i++) {
    const expectedPrevious = subDays(loggedDays[i - 1], 1);
    if (isSameDay(loggedDays[i], expectedPrevious)) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
