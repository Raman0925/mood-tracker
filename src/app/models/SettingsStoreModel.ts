import {Instance, SnapshotOut, types} from 'mobx-state-tree';
import {DEFAULT_TAGS} from './tags';

const CustomTagModel = types.model('CustomTag', {
  id: types.identifier,
  label: types.string,
  isCustom: types.optional(types.boolean, true),
});

export const SettingsStoreModel = types
  .model('SettingsStore', {
    hasCompletedOnboarding: types.optional(types.boolean, false),
    displayName: types.maybeNull(types.string),
    minEntriesForInsights: types.optional(types.number, 5),
    customTags: types.array(CustomTagModel),
  })
  .actions(store => ({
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
      const collides =
        DEFAULT_TAGS.some(tag => tag.id === id) ||
        store.customTags.some(tag => tag.id === id);
      if (collides) {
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
