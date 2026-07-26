import {Instance, SnapshotOut, types} from 'mobx-state-tree';
import {isSameDay} from 'date-fns';
import {MoodEntryInput, MoodEntryModel} from './MoodEntry';
import {generateId} from '../utils/id';
import {currentStreak as computeCurrentStreak} from '../utils/insights';

/**
 * Collection + CRUD for mood entries. Insight math (streaks, averages,
 * trends) lives in `utils/insights.ts` as pure functions — this store only
 * owns the data and delegates calculation to keep it independently testable.
 */
export const MoodStoreModel = types
  .model('MoodStore', {
    entries: types.array(MoodEntryModel),
  })
  .views(store => ({
    get activeEntries() {
      return store.entries.filter(entry => !entry.deletedAt);
    },
  }))
  .views(store => ({
    entriesInRange(start: Date, end: Date) {
      return store.activeEntries.filter(entry => {
        const loggedAt = new Date(entry.loggedAt);
        return loggedAt >= start && loggedAt <= end;
      });
    },
    get todayEntry() {
      const now = new Date();
      return store.activeEntries.find(entry =>
        isSameDay(new Date(entry.loggedAt), now),
      );
    },
    get currentStreak() {
      return computeCurrentStreak(store.activeEntries);
    },
  }))
  .actions(store => ({
    addEntry(input: MoodEntryInput) {
      const now = new Date().toISOString();
      const entry = MoodEntryModel.create({
        id: generateId(),
        moodScore: input.moodScore,
        note: input.note ?? '',
        tags: input.tags ?? [],
        loggedAt: input.loggedAt ?? now,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      });
      store.entries.push(entry);
      return entry;
    },
    updateEntry(
      id: string,
      changes: Partial<Pick<MoodEntryInput, 'moodScore' | 'note' | 'tags' | 'loggedAt'>>,
    ) {
      const entry = store.entries.find(candidate => candidate.id === id);
      if (!entry) {
        return;
      }
      if (changes.moodScore !== undefined) {
        entry.moodScore = changes.moodScore;
      }
      if (changes.note !== undefined) {
        entry.note = changes.note;
      }
      if (changes.tags !== undefined) {
        entry.tags.replace(changes.tags);
      }
      if (changes.loggedAt !== undefined) {
        entry.loggedAt = changes.loggedAt;
      }
      entry.updatedAt = new Date().toISOString();
    },
    softDeleteEntry(id: string) {
      const entry = store.entries.find(candidate => candidate.id === id);
      if (!entry) {
        return;
      }
      entry.deletedAt = new Date().toISOString();
      entry.updatedAt = entry.deletedAt;
    },
    restoreEntry(id: string) {
      const entry = store.entries.find(candidate => candidate.id === id);
      if (!entry) {
        return;
      }
      entry.deletedAt = null;
      entry.updatedAt = new Date().toISOString();
    },
    clearAllEntries() {
      store.entries.clear();
    },
  }));

export type MoodStore = Instance<typeof MoodStoreModel>;
export type MoodStoreSnapshot = SnapshotOut<typeof MoodStoreModel>;
