import {subDays, formatISO} from 'date-fns';
import {
  averageByTag,
  averageByWeekday,
  currentStreak,
  InsightEntry,
  rollingAverage,
  trendDirection,
} from '../app/utils/insights';

function entryDaysAgo(
  daysAgo: number,
  moodScore: number,
  tags: string[] = [],
): InsightEntry {
  return {
    moodScore,
    tags,
    loggedAt: formatISO(subDays(new Date(), daysAgo)),
    deletedAt: null,
  };
}

describe('rollingAverage', () => {
  test('averages only entries within the trailing window', () => {
    const entries: InsightEntry[] = [
      entryDaysAgo(0, 5),
      entryDaysAgo(1, 3),
      entryDaysAgo(10, 1), // outside a 7-day window
    ];
    expect(rollingAverage(entries, 7)).toBe(4);
  });

  test('returns 0 when there are no entries in range', () => {
    expect(rollingAverage([], 7)).toBe(0);
  });

  test('excludes soft-deleted entries', () => {
    const entries: InsightEntry[] = [
      {...entryDaysAgo(0, 5), deletedAt: formatISO(new Date())},
      entryDaysAgo(0, 1),
    ];
    expect(rollingAverage(entries, 7)).toBe(1);
  });
});

describe('trendDirection', () => {
  test('detects an upward trend', () => {
    const entries: InsightEntry[] = [
      entryDaysAgo(1, 5),
      entryDaysAgo(2, 5),
      entryDaysAgo(9, 1),
      entryDaysAgo(10, 1),
    ];
    expect(trendDirection(entries)).toBe('up');
  });

  test('detects a downward trend', () => {
    const entries: InsightEntry[] = [
      entryDaysAgo(1, 1),
      entryDaysAgo(2, 1),
      entryDaysAgo(9, 5),
      entryDaysAgo(10, 5),
    ];
    expect(trendDirection(entries)).toBe('down');
  });

  test('is flat when there is not enough history', () => {
    const entries: InsightEntry[] = [entryDaysAgo(1, 5)];
    expect(trendDirection(entries)).toBe('flat');
  });
});

describe('averageByTag', () => {
  test('groups scores by tag id', () => {
    const entries: InsightEntry[] = [
      entryDaysAgo(0, 4, ['work', 'sleep']),
      entryDaysAgo(1, 2, ['work']),
    ];
    expect(averageByTag(entries)).toEqual({work: 3, sleep: 4});
  });
});

describe('averageByWeekday', () => {
  test('groups scores by weekday label', () => {
    const monday = new Date('2024-01-01T09:00:00Z'); // a Monday
    const entries: InsightEntry[] = [
      {moodScore: 4, tags: [], loggedAt: formatISO(monday), deletedAt: null},
    ];
    expect(averageByWeekday(entries)).toEqual({Monday: 4});
  });
});

describe('currentStreak', () => {
  test('counts consecutive days ending today', () => {
    const entries: InsightEntry[] = [
      entryDaysAgo(0, 3),
      entryDaysAgo(1, 3),
      entryDaysAgo(2, 3),
      entryDaysAgo(5, 3), // gap, should not extend the streak
    ];
    expect(currentStreak(entries)).toBe(3);
  });

  test('still counts a streak that ended yesterday', () => {
    const entries: InsightEntry[] = [entryDaysAgo(1, 3), entryDaysAgo(2, 3)];
    expect(currentStreak(entries)).toBe(2);
  });

  test('is broken once the most recent entry is more than a day old', () => {
    const entries: InsightEntry[] = [entryDaysAgo(3, 3)];
    expect(currentStreak(entries)).toBe(0);
  });

  test('is 0 for no entries', () => {
    expect(currentStreak([])).toBe(0);
  });
});
