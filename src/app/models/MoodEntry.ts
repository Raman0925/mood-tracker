import {Instance, SnapshotOut, types} from 'mobx-state-tree';

const MoodScore = types.refinement(
  'MoodScore',
  types.number,
  value => Number.isInteger(value) && value >= 1 && value <= 5,
);

/**
 * A single day's mood log. `loggedAt` is the date/time the entry is *for*
 * (editable, defaults to now); `createdAt`/`updatedAt` track the record's
 * own lifecycle. Soft-deleted via `deletedAt` rather than removed from the
 * store, so history stays reconstructable.
 */
export const MoodEntryModel = types.model('MoodEntry', {
  id: types.identifier,
  moodScore: MoodScore,
  note: types.optional(types.string, ''),
  tags: types.array(types.string),
  loggedAt: types.string,
  createdAt: types.string,
  updatedAt: types.string,
  deletedAt: types.maybeNull(types.string),
});

export interface MoodEntryInput {
  moodScore: number;
  note?: string;
  tags?: string[];
  loggedAt?: string;
}

export type MoodEntry = Instance<typeof MoodEntryModel>;
export type MoodEntrySnapshot = SnapshotOut<typeof MoodEntryModel>;
