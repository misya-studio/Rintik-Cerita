import { SoundEffectKind } from '../types/story';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine',
  endFreq?: number,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime + startOffset;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.025, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
let tapNoteIdx = 0;

/** Soft paper rustle when flipping a storybook page */
export function playPageFlip(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const bufferSize = Math.floor(ctx.sampleRate * 0.16);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * 0.28;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.16);
  filter.Q.value = 1.2;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.22, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
}

/** Gentle joyful marimba/kalimba note when tapping anywhere on the illustration */
export function playGentleTap(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const freq = PENTATONIC[tapNoteIdx % PENTATONIC.length];
  tapNoteIdx += 1;
  playTone(ctx, freq, 0, 0.34, 0.12, 'triangle');
  playTone(ctx, freq * 2, 0.02, 0.22, 0.04, 'sine');
}

/** Thematic sound effects for interactive hotspots */
export function playSoundEffect(kind: SoundEffectKind, enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  switch (kind) {
    case 'chime':
      playTone(ctx, 659.25, 0, 0.45, 0.14, 'triangle');
      playTone(ctx, 987.77, 0.08, 0.5, 0.11, 'sine');
      break;
    case 'sparkle':
      [587.33, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        playTone(ctx, f, i * 0.055, 0.36, 0.09, 'sine');
      });
      break;
    case 'pop':
      playTone(ctx, 340, 0, 0.14, 0.16, 'sine', 780);
      break;
    case 'splash':
      playTone(ctx, 520, 0, 0.18, 0.11, 'sine', 240);
      playTone(ctx, 740, 0.08, 0.22, 0.08, 'sine', 380);
      playTone(ctx, 920, 0.14, 0.18, 0.06, 'sine', 520);
      break;
    case 'whale':
      playTone(ctx, 190, 0, 0.9, 0.14, 'sine', 135);
      playTone(ctx, 285, 0.12, 0.78, 0.06, 'triangle', 195);
      break;
    case 'bird':
      playTone(ctx, 1480, 0, 0.11, 0.09, 'sine', 2180);
      playTone(ctx, 1620, 0.14, 0.13, 0.09, 'sine', 2420);
      playTone(ctx, 1390, 0.3, 0.14, 0.08, 'sine', 1950);
      break;
    case 'frog':
      playTone(ctx, 240, 0, 0.12, 0.13, 'triangle', 320);
      playTone(ctx, 220, 0.16, 0.15, 0.12, 'triangle', 300);
      break;
    case 'flute':
      playTone(ctx, 587.33, 0, 0.25, 0.11, 'sine');
      playTone(ctx, 659.25, 0.2, 0.26, 0.11, 'sine');
      playTone(ctx, 783.99, 0.4, 0.42, 0.11, 'sine');
      break;
    case 'boing':
      playTone(ctx, 220, 0, 0.16, 0.15, 'triangle', 540);
      playTone(ctx, 540, 0.14, 0.22, 0.1, 'triangle', 360);
      break;
    case 'starWin':
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playTone(ctx, f, i * 0.08, 0.48, 0.12, 'triangle');
      });
      break;
  }
}

export function playCelebrationFanfare(enabled: boolean) {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
  const starts = [0, 0.1, 0.2, 0.3, 0.48, 0.58, 0.72];
  notes.forEach((n, i) => {
    playTone(ctx, n, starts[i], i === notes.length - 1 ? 0.75 : 0.28, 0.12, 'triangle');
  });
}
