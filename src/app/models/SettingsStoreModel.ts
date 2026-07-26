import {Instance, SnapshotOut, types} from 'mobx-state-tree';

const CustomTagModel = types.model('CustomTag', {
  id: types.identifier,
  label: types.string,
  isCustom: types.optional(types.boolean, true),
});

export const SettingsStoreModel = types
  .model('SettingsStore', {
    reminderEnabled: types.optional(types.boolean, false),
    reminderTime: types.optional(types.string, '20:00'),
    hasCompletedOnboarding: types.optional(types.boolean, false),
    displayName: types.maybeNull(types.string),
    minEntriesForInsights: types.optional(types.number, 5),
    customTags: types.array(CustomTagModel),
  })
  .actions(store => ({
    setReminderEnabled(enabled: boolean) {
      store.reminderEnabled = enabled;
    },
    setReminderTime(time: string) {
      store.reminderTime = time;
    },
    completeOnboarding(displayName?: string) {
      store.hasCompletedOnboarding = true;
      if (displayName) {
        store.displayName = displayName;
      }
    },
    setDisplayName(name: string | null) {
      store.displayName = name;
    },
    addCustomTag(id: string, label: string) {
      if (store.customTags.some(tag => tag.id === id)) {
        return;
      }
      store.customTags.push(CustomTagModel.create({id, label, isCustom: true}));
    },
    resetOnboarding() {
      store.hasCompletedOnboarding = false;
    },
  }));

export type SettingsStore = Instance<typeof SettingsStoreModel>;
export type SettingsStoreSnapshot = SnapshotOut<typeof SettingsStoreModel>;
