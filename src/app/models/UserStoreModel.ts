import {Instance, SnapshotOut, types, flow} from 'mobx-state-tree';
import {load, remove, save} from '../utils/storage';

const USER_STORAGE_KEY = 'user';

const UserModel = types.model('User', {
  id: types.identifier,
  name: types.string,
  email: types.maybe(types.string),
});

/**
 * Example MST store demonstrating the app's store pattern: a `types.model`
 * with actions (sync + async via `flow`), backed by MMKV storage. Add
 * new stores next to this one and re-export them from `models/index.ts`.
 */
export const UserStoreModel = types
  .model('UserStore', {
    user: types.maybe(UserModel),
    isLoading: types.optional(types.boolean, false),
    isSessionRestoreComplete: types.optional(types.boolean, false),
  })
  .actions(store => ({
    setUser(user: {id: string; name: string; email?: string}) {
      store.user = UserModel.create(user);
      save(USER_STORAGE_KEY, user);
    },
    clearUser() {
      store.user = undefined;
      remove(USER_STORAGE_KEY);
    },
    setLoading(loading: boolean) {
      store.isLoading = loading;
    },
  }))
  .actions(store => ({
    restoreSession: flow(function* restoreSession() {
      store.isLoading = true;
      try {
        const user = load<{id: string; name: string; email?: string}>(
          USER_STORAGE_KEY,
        );
        if (user) {
          store.user = UserModel.create(user);
        }
      } finally {
        store.isLoading = false;
        store.isSessionRestoreComplete = true;
      }
    }),
  }));

export type UserStore = Instance<typeof UserStoreModel>;
export type UserStoreSnapshot = SnapshotOut<typeof UserStoreModel>;
