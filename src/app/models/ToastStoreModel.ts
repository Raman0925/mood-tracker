import {Instance, SnapshotOut, types} from 'mobx-state-tree';

const ToastModel = types.model('Toast', {
  message: types.string,
  type: types.enumeration(['success', 'error', 'info']),
  duration: types.optional(types.number, 5000),
  description: types.optional(types.string, ''),
});

export const ToastStoreModel = types
  .model('ToastStore', {
    toast: types.maybeNull(ToastModel),
  })
  .actions(store => ({
    setToast(toast: {
      message: string;
      type: 'success' | 'error' | 'info';
      duration?: number;
      description?: string;
    }) {
      store.toast = ToastModel.create(toast);
    },
    clearMessage() {
      store.toast = null;
    },
  }));

export type ToastStore = Instance<typeof ToastStoreModel>;
export type ToastStoreSnapshot = SnapshotOut<typeof ToastStoreModel>;
