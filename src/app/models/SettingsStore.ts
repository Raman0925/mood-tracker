import {SettingsStoreModel, SettingsStoreSnapshot} from './SettingsStoreModel';
import {load} from '../utils/storage';
import {persistStoreSnapshot} from './persistence';

const SETTINGS_STORE_STORAGE_KEY = 'settingsStore';

const persisted = load<SettingsStoreSnapshot>(SETTINGS_STORE_STORAGE_KEY);

export const settingsStore = SettingsStoreModel.create(persisted ?? {});

persistStoreSnapshot(settingsStore, SETTINGS_STORE_STORAGE_KEY);
