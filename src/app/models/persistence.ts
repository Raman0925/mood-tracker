import {IAnyStateTreeNode, onSnapshot} from 'mobx-state-tree';
import {save} from '../utils/storage';

const DEBOUNCE_MS = 300;

/**
 * Wires a store instance's snapshots to MMKV, debounced so rapid edits
 * (e.g. typing a note) don't trigger a write per keystroke.
 */
export function persistStoreSnapshot(
  store: IAnyStateTreeNode,
  storageKey: string,
): void {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  onSnapshot(store, snapshot => {
    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(() => {
      save(storageKey, snapshot);
    }, DEBOUNCE_MS);
  });
}
