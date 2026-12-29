import { NarrationSpeed } from '../types/story';

const SPEED_RATE: Record<NarrationSpeed, number> = {
  slow: 0.78,
  normal: 0.94,
  fast: 1.12,
};

let activeUtteranceId = 0;

function pickIndonesianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  return (
    voices.find((v) => v.lang.toLowerCase() === 'id-id' && /google|natural|damayanti|gadis|ardi/i.test(v.name)) ||
    voices.find((v) => v.lang.toLowerCase() === 'id-id') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('id')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ms')) ||
    null
  );
}

export function stopNarration() {
  activeUtteranceId += 1;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore synthesis cancel quirks
    }
  }
}

interface StartNarrationOptions {
  text: string;
  speed: NarrationSpeed;
  onFinish: () => void;
}

/**
 * Narrates the entire page sentence smoothly in Indonesian without
 * any word-by-word highlight timers or desynced overlays.
 */
export function startPageNarration({ text, speed, onFinish }: StartNarrationOptions): () => void {
  stopNarration();
  const myId = activeUtteranceId;
  const rate = SPEED_RATE[speed];

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  let fallbackTimer: number | null = null;
  let finished = false;

  const finishOnce = () => {
    if (finished || myId !== activeUtteranceId) return;
    finished = true;
    if (fallbackTimer !== null) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
    onFinish();
  };

  if (!supported) {
    // Graceful silent pacing fallback when Web Speech API is unavailable
    const approxDurationMs = Math.max(2400, text.split(/\s+/).length * (speed === 'slow' ? 560 : speed === 'fast' ? 320 : 420));
    fallbackTimer = window.setTimeout(finishOnce, approxDurationMs);
    return () => {
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      if (myId === activeUtteranceId) activeUtteranceId += 1;
    };
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickIndonesianVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || 'id-ID';
    utterance.rate = rate;
    utterance.pitch = 1.04;

    utterance.onend = finishOnce;
    utterance.onerror = finishOnce;

    window.speechSynthesis.speak(utterance);
  } catch {
    finishOnce();
  }

  return () => {
    if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
    if (myId === activeUtteranceId) {
      stopNarration();
    }
  };
}
