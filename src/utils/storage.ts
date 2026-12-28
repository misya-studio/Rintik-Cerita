import { ReaderStateStorage } from '../types/story';

const STORAGE_KEY = 'kisah_ceria_reader_v1';

export const DEFAULT_READER_STATE: ReaderStateStorage = {
  favorites: [],
  completedStories: [],
  lastPageByStory: {},
  lastStoryId: null,
  discoveredHotspots: {},
  narrationSpeed: 'normal',
  sfxEnabled: true,
  autoTurn: false,
  layoutMode: 'spread',
};

export function loadReaderState(): ReaderStateStorage {
  if (typeof window === 'undefined') return DEFAULT_READER_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_READER_STATE;
    const parsed = JSON.parse(raw) as Partial<ReaderStateStorage>;
    return {
      ...DEFAULT_READER_STATE,
      ...parsed,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      completedStories: Array.isArray(parsed.completedStories) ? parsed.completedStories : [],
      lastPageByStory:
        parsed.lastPageByStory && typeof parsed.lastPageByStory === 'object' ? parsed.lastPageByStory : {},
      discoveredHotspots:
        parsed.discoveredHotspots && typeof parsed.discoveredHotspots === 'object'
          ? parsed.discoveredHotspots
          : {},
    };
  } catch {
    return DEFAULT_READER_STATE;
  }
}

export function saveReaderState(state: ReaderStateStorage) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
