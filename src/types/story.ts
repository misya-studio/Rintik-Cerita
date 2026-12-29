export type StoryCategory =
  | 'Petualangan'
  | 'Imajinasi'
  | 'Alam & Musik'
  | 'Kisah Nabi'
  | 'Seri Emosi'
  | 'Seri Kehidupan';

export interface ProphetItem {
  number: number;
  name: string;
  titleHint: string;
  storyId: string | null;
}

export interface EmotionBookItem {
  number: number;
  title: string;
  feelingHint: string;
  accentColor: string;
  storyId: string | null;
}

export interface DailyLifeBookItem {
  number: number;
  title: string;
  activityHint: string;
  roomLabel: string;
  accentColor: string;
  adabNote?: string;
  storyId: string | null;
}

export type AmbientTheme = 'meadow' | 'clouds' | 'twilight' | 'ocean' | 'pond' | 'concert';

export type TouchParticleKind = 'stars' | 'petals' | 'fireflies' | 'bubbles' | 'notes';

export type SoundEffectKind =
  | 'chime'
  | 'sparkle'
  | 'pop'
  | 'splash'
  | 'whale'
  | 'bird'
  | 'frog'
  | 'flute'
  | 'boing'
  | 'starWin';

export type NarrationSpeed = 'slow' | 'normal' | 'fast';

export type ReaderLayoutMode = 'spread' | 'immersive';

export interface StoryHotspot {
  id: string;
  /** Horizontal position inside illustration frame (0–100%) */
  x: number;
  /** Vertical position inside illustration frame (0–100%) */
  y: number;
  /** Short Indonesian label shown gently after discovery or tap */
  label: string;
  /** Short cheerful reaction displayed & optionally spoken on tap */
  reaction: string;
  sound: SoundEffectKind;
  particle: TouchParticleKind;
}

export interface StoryPage {
  id: string;
  pageNumber: number;
  chapterTitle: string;
  /** Full Bahasa Indonesia narration text */
  text: string;
  /** Generated illustration URL path */
  imageUrl: string;
  imageAlt: string;
  /** Optional zoom/pan CSS object position for varied framing */
  objectPosition?: string;
  /** Subtle scale crop to keep watercolor borders completely hidden */
  imageScale?: number;
  /** Ambient animated overlays living on top of the illustration */
  ambientTheme: AmbientTheme;
  /** Particle burst triggered when tapping anywhere on the illustration */
  touchParticle: TouchParticleKind;
  /** Warm hint encouraging the child to interact with the page */
  touchHint: string;
  /** Interactive tappable hotspots mapped to real characters in the art */
  hotspots: StoryHotspot[];
  /** Warm background tint for the illustration mat */
  matColor: string;
}

export interface Story {
  id: string;
  title: string;
  subtitle: string;
  category: StoryCategory;
  ageRange: string;
  durationMinutes: number;
  coverImage: string;
  coverPosition?: string;
  coverAlt: string;
  accentColor: string;
  author: string;
  summary: string;
  moralMessage: string;
  pages: StoryPage[];
}

export interface ReaderStateStorage {
  favorites: string[];
  completedStories: string[];
  /** Map of storyId -> last read page index (0-based) */
  lastPageByStory: Record<string, number>;
  /** Last opened story id for quick continue reading */
  lastStoryId: string | null;
  /** Map of hotspotId -> true */
  discoveredHotspots: Record<string, boolean>;
  /** Preferences */
  narrationSpeed: NarrationSpeed;
  sfxEnabled: boolean;
  autoTurn: boolean;
  layoutMode: ReaderLayoutMode;
}
