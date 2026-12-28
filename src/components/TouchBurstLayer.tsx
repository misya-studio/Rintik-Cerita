import type { CSSProperties } from 'react';
import { TouchParticleKind } from '../types/story';

export interface TouchBurst {
  id: number;
  xPercent: number;
  yPercent: number;
  kind: TouchParticleKind;
  reaction?: string;
}

interface TouchBurstLayerProps {
  bursts: TouchBurst[];
}

const PARTICLE_VECTORS = [
  { dx: -54, dy: -42, rot: '-35deg', color: '#FBBF24' },
  { dx: 0, dy: -66, rot: '18deg', color: '#F472B6' },
  { dx: 56, dy: -44, rot: '42deg', color: '#38BDF8' },
  { dx: 68, dy: 4, rot: '65deg', color: '#34D399' },
  { dx: 48, dy: 46, rot: '120deg', color: '#FBBF24' },
  { dx: -6, dy: 58, rot: '-28deg', color: '#FB7185' },
  { dx: -52, dy: 42, rot: '-80deg', color: '#A78BFA' },
  { dx: -68, dy: -4, rot: '-52deg', color: '#FCD34D' },
];

function ParticleGlyph({ kind, color }: { kind: TouchParticleKind; color: string }) {
  if (kind === 'notes') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 drop-shadow-sm" style={{ color }}>
        <path fill="currentColor" d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
      </svg>
    );
  }
  if (kind === 'bubbles') {
    return (
      <span
        className="block h-4 w-4 rounded-full border-2 border-white/90 bg-cyan-200/45 shadow-sm"
      />
    );
  }
  if (kind === 'petals') {
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5 drop-shadow-sm" style={{ color }}>
        <path
          fill="currentColor"
          d="M12 3C7 3 4 8 6 13c2 5 6 8 6 8s4-3 6-8c2-5-1-10-6-10z"
        />
      </svg>
    );
  }
  if (kind === 'fireflies') {
    return (
      <span
        className="block h-3 w-3 rounded-full bg-amber-200 shadow-[0_0_12px_4px_rgba(253,224,71,0.95)]"
      />
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 drop-shadow-sm" style={{ color }}>
      <path
        fill="currentColor"
        d="M12 1.8l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17l-6.1 3.4 1.4-6.8-5.1-4.7 6.9-.8z"
      />
    </svg>
  );
}

export function TouchBurstLayer({ bursts }: TouchBurstLayerProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="absolute"
          style={{
            left: `${burst.xPercent}%`,
            top: `${burst.yPercent}%`,
          }}
        >
          {/* Expanding touch ripple */}
          <span className="animate-touch-ripple absolute h-14 w-14 rounded-full border-2 border-amber-200/90 bg-white/20" />

          {/* Outward flying colorful particles */}
          {PARTICLE_VECTORS.map((v, i) => (
            <span
              key={i}
              className="animate-burst-fly absolute"
              style={
                {
                  '--dx': `${v.dx}px`,
                  '--dy': `${v.dy}px`,
                  '--rot': v.rot,
                } as CSSProperties
              }
            >
              <ParticleGlyph kind={burst.kind} color={v.color} />
            </span>
          ))}

          {/* Playful floating reaction text when a hotspot is tapped */}
          {burst.reaction && (
            <div className="animate-cheer-pop absolute z-20 whitespace-nowrap rounded-2xl bg-[#FFFEFA]/95 px-3.5 py-1.5 text-sm font-semibold text-[#231F1A] shadow-lg ring-1 ring-amber-300/70">
              {burst.reaction}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
