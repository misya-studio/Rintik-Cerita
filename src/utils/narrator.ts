import { NarrationSpeed } from '../types/story';

const SPEED_RATES: Record<NarrationSpeed, number> = {
  slow: 0.78,
  normal: 0.94,
  fast: 1.12,
};

function pickIndonesianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  // Prefer warm Indonesian voices if installed
  const exactId = voices.find((v) => v.lang.toLowerCase() === 'id-id');
  if (exactId) return exactId;

  const anyId = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
  if (anyId) return anyId;

  const malay = voices.find((v) => v.lang.toLowerCase().startsWith('ms'));
  if (malay) return malay;

  return voices.find((v) => v.default) || voices[0];
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopNarration() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore browser quirks
  }
}

export interface WordSpan {
  word: string;
  start: number;
  end: number;
  index: number;
}

/** Splits story text into word spans with exact character offsets for highlighting */
export function tokenizeWords(text: string): WordSpan[] {
  const spans: WordSpan[] = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = regex.exec(text)) !== null) {
    spans.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
      index,
    });
    index += 1;
  }
  return spans;
}

/** Speaks a single short word or character cheer */
export function speakShortText(text: string, speed: NarrationSpeed = 'normal') {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickIndonesianVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = 'id-ID';
    utterance.rate = Math.min(1.08, SPEED_RATES[speed] * 1.04);
    utterance.pitch = 1.14;
    utterance.volume = 0.95;
    window.speechSynthesis.speak(utterance);
  } catch {
    // silent fallback
  }
}

export interface NarratePageOptions {
  text: string;
  speed: NarrationSpeed;
  onWordChange: (wordIndex: number) => void;
  onFinish: () => void;
  onError?: () => void;
}

/**
 * Narrates a story page with synchronized word-by-word karaoke highlighting.
 * Uses native SpeechSynthesis onboundary events when fired, plus an adaptive
 * fallback timer so highlighting works smoothly on every tablet browser.
 */
export function startPageNarration({
  text,
  speed,
  onWordChange,
  onFinish,
  onError,
}: NarratePageOptions): () => void {
  const words = tokenizeWords(text);
  let cancelled = false;
  let sawBoundary = false;
  let fallbackTimer: number | null = null;
  let currentFallbackIdx = 0;

  const clearTimer = () => {
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  };

  const cleanup = () => {
    cancelled = true;
    clearTimer();
    stopNarration();
  };

  const runFallbackStep = () => {
    if (cancelled || sawBoundary) return;
    if (currentFallbackIdx >= words.length) {
      onWordChange(-1);
      onFinish();
      return;
    }
    const w = words[currentFallbackIdx];
    onWordChange(currentFallbackIdx);
    currentFallbackIdx += 1;

    const baseMsPerChar = speed === 'slow' ? 78 : speed === 'fast' ? 48 : 62;
    const punctuationPause = /[.!?]$/.test(w.word) ? 320 : /[,;:]$/.test(w.word) ? 180 : 0;
    const delay = Math.max(240, w.word.length * baseMsPerChar + 150 + punctuationPause);

    fallbackTimer = window.setTimeout(runFallbackStep, delay);
  };

  if (!isSpeechSupported()) {
    runFallbackStep();
    return cleanup;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickIndonesianVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = 'id-ID';
    utterance.rate = SPEED_RATES[speed];
    utterance.pitch = 1.08;
    utterance.volume = 1;

    utterance.onstart = () => {
      if (cancelled) return;
      onWordChange(0);
      // Wait briefly to see if browser fires onboundary; if not, animate smoothly
      fallbackTimer = window.setTimeout(() => {
        if (!cancelled && !sawBoundary) {
          currentFallbackIdx = 1;
          runFallbackStep();
        }
      }, 420);
    };

    utterance.onboundary = (event) => {
      if (cancelled) return;
      if (event.name === 'word') {
        sawBoundary = true;
        clearTimer();
        const charIdx = event.charIndex;
        const found = words.find((w) => charIdx >= w.start && charIdx <= w.end);
        if (found) {
          onWordChange(found.index);
        }
      }
    };

    utterance.onend = () => {
      if (cancelled) return;
      clearTimer();
      onWordChange(-1);
      onFinish();
    };

    utterance.onerror = () => {
      if (cancelled) return;
      clearTimer();
      if (onError) onError();
      onWordChange(-1);
      onFinish();
    };

    window.speechSynthesis.speak(utterance);

    // Safety start if some iOS/Android webviews delay onstart
    window.setTimeout(() => {
      if (!cancelled && !sawBoundary && fallbackTimer === null && currentFallbackIdx === 0) {
        if (window.speechSynthesis.speaking) {
          runFallbackStep();
        }
      }
    }, 650);
  } catch {
    runFallbackStep();
  }

  return cleanup;
}
