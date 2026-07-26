import {MoodStoreModel, MoodStoreSnapshot} from './MoodStoreModel';
import {load} from '../utils/storage';
import {persistStoreSnapshot} from './persistence';

const MOOD_STORE_STORAGE_KEY = 'moodStore';

const persisted = load<MoodStoreSnapshot>(MOOD_STORE_STORAGE_KEY);

export const moodStore = MoodStoreModel.create(persisted ?? {entries: []});

persistStoreSnapshot(moodStore, MOOD_STORE_STORAGE_KEY);
