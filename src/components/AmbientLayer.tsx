import { AmbientTheme } from '../types/story';

interface AmbientLayerProps {
  theme: AmbientTheme;
}

/**
 * Lightweight compositor-only living world animations layered gently
 * on top of each storybook illustration so every page feels alive.
 */
export function AmbientLayer({ theme }: AmbientLayerProps) {
  if (theme === 'clouds') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Soft twinkling sun sparkles */}
        {[
          { left: '16%', top: '18%', delay: '0s', size: 12 },
          { left: '42%', top: '14%', delay: '0.8s', size: 10 },
          { left: '66%', top: '22%', delay: '1.5s', size: 14 },
          { left: '84%', top: '38%', delay: '0.4s', size: 11 },
          { left: '30%', top: '62%', delay: '2.1s', size: 9 },
        ].map((s, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className="animate-twinkle absolute text-amber-200 drop-shadow-[0_0_6px_rgba(253,224,71,0.85)]"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
            }}
          >
            <path
              fill="currentColor"
              d="M12 1l2.8 7.5L22 12l-7.2 3.5L12 23l-2.8-7.5L2 12l7.2-3.5z"
            />
          </svg>
        ))}
        {/* Drifting pastel petals */}
        {[
          { left: '14%', delay: '0s', color: '#FDE68A' },
          { left: '48%', delay: '2.4s', color: '#FBCFE8' },
          { left: '78%', delay: '4.1s', color: '#A5F3FC' },
        ].map((p, idx) => (
          <span
            key={idx}
            className="animate-petal absolute top-0 h-2.5 w-3.5 rounded-full opacity-80"
            style={{
              left: p.left,
              backgroundColor: p.color,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    );
  }

  if (theme === 'twilight' || theme === 'ocean') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Warm twinkling stars / fireflies */}
        {[
          { left: '12%', top: '16%', delay: '0.2s', size: 10 },
          { left: '28%', top: '11%', delay: '1.1s', size: 8 },
          { left: '54%', top: '18%', delay: '0.6s', size: 11 },
          { left: '72%', top: '12%', delay: '1.8s', size: 9 },
          { left: '86%', top: '28%', delay: '0.4s', size: 10 },
          { left: '82%', top: '62%', delay: '1.3s', size: 7 },
          { left: '18%', top: '58%', delay: '2.0s', size: 7 },
        ].map((s, idx) => (
          <span
            key={idx}
            className="animate-twinkle absolute rounded-full bg-amber-200 shadow-[0_0_12px_3px_rgba(253,230,138,0.85)]"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
            }}
          />
        ))}
        {/* Gently rising sea bubbles for ocean scenes */}
        {theme === 'ocean' &&
          [
            { left: '14%', bottom: '8%', delay: '0s', size: 10 },
            { left: '34%', bottom: '12%', delay: '1.4s', size: 14 },
            { left: '62%', bottom: '6%', delay: '2.5s', size: 9 },
            { left: '84%', bottom: '14%', delay: '0.9s', size: 12 },
          ].map((b, idx) => (
            <span
              key={idx}
              className="animate-bubble absolute rounded-full border border-white/70 bg-cyan-100/25"
              style={{
                left: b.left,
                bottom: b.bottom,
                width: b.size,
                height: b.size,
                animationDelay: b.delay,
              }}
            />
          ))}
      </div>
    );
  }

  if (theme === 'pond' || theme === 'concert') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Floating glowing musical notes */}
        {[
          { left: '20%', top: '42%', delay: '0s', color: '#FEF08A' },
          { left: '52%', top: '34%', delay: '1.6s', color: '#FDE68A' },
          { left: '78%', top: '48%', delay: '0.8s', color: '#FBCFE8' },
          { left: '36%', top: '66%', delay: '2.4s', color: '#BBF7D0' },
        ].map((n, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className="animate-note absolute h-5 w-5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.22)]"
            style={{
              left: n.left,
              top: n.top,
              color: n.color,
              animationDelay: n.delay,
            }}
          >
            <path
              fill="currentColor"
              d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"
            />
          </svg>
        ))}
        {/* Soft forest sunbeams / drifting petals */}
        {[
          { left: '16%', delay: '0.5s', color: '#FDE68A' },
          { left: '64%', delay: '3.2s', color: '#FBCFE8' },
        ].map((p, idx) => (
          <span
            key={idx}
            className="animate-petal absolute top-0 h-2.5 w-3 rounded-full opacity-80"
            style={{
              left: p.left,
              backgroundColor: p.color,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    );
  }

  /* meadow theme */
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {[
        { left: '22%', delay: '0s', color: '#FDE68A' },
        { left: '56%', delay: '2.1s', color: '#FECDD3' },
        { left: '80%', delay: '3.8s', color: '#FFFFFF' },
      ].map((p, idx) => (
        <span
          key={idx}
          className="animate-petal absolute top-0 h-2.5 w-3.5 rounded-full opacity-85"
          style={{
            left: p.left,
            backgroundColor: p.color,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
