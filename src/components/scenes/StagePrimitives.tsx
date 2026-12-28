import type { CSSProperties, ReactNode } from 'react';
import type { MediaSlot, SurfaceTheme } from '../../types/wrapped';

export function lineStart(scene: { scriptLines: { startOffsetSec: number }[] }, index: number, fallback: number): number {
  return scene.scriptLines[index]?.startOffsetSec ?? fallback;
}

export function lineEnd(scene: { scriptLines: { endOffsetSec: number }[] }, index: number, fallback: number): number {
  return scene.scriptLines[index]?.endOffsetSec ?? fallback;
}

interface BeatProps {
  at: number;
  elapsed: number;
  reducedMotion: boolean;
  from?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'slam';
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function Beat({
  at,
  elapsed,
  reducedMotion,
  from = 'up',
  className = '',
  style,
  children,
}: BeatProps) {
  const shown = reducedMotion || elapsed >= at;
  const hiddenTransform =
    from === 'left'
      ? 'translate3d(-38px, 0, 0) scale(0.96)'
      : from === 'right'
        ? 'translate3d(38px, 0, 0) scale(0.96)'
        : from === 'scale'
          ? 'scale(0.72) rotate(-3deg)'
          : from === 'slam'
            ? 'scale(1.5)'
            : from === 'down'
              ? 'translate3d(0, -28px, 0)'
              : 'translate3d(0, 28px, 0)';
  return (
    <div
      className={`beat ${shown ? '' : 'beat-out'} ${className}`}
      style={{
        transform: shown ? 'none' : hiddenTransform,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

interface PhotoCardProps {
  slot: MediaSlot;
  at: number;
  elapsed: number;
  reducedMotion: boolean;
  isPaused?: boolean;
  theme?: SurfaceTheme;
  rotate?: number;
  parallax?: number;
  from?: 'left' | 'right' | 'up' | 'scale';
  className?: string;
  aspectClass?: string;
  showCaption?: boolean;
  onInspect?: (slot: MediaSlot) => void;
}

export function PhotoCard({
  slot,
  at,
  elapsed,
  reducedMotion,
  isPaused = false,
  theme = 'dark',
  rotate = 0,
  parallax = 0,
  from = 'up',
  className = '',
  aspectClass = 'aspect-[4/3]',
  showCaption = false,
  onInspect,
}: PhotoCardProps) {
  const shown = reducedMotion || elapsed >= at;
  const isLight = theme === 'light';
  const hiddenTransform =
    from === 'left'
      ? 'translate3d(-60px, 20px, 0) rotate(-8deg) scale(0.92)'
      : from === 'right'
        ? 'translate3d(60px, 20px, 0) rotate(8deg) scale(0.92)'
        : from === 'scale'
          ? 'scale(0.68) rotate(-6deg)'
          : 'translate3d(0, 44px, 0) rotate(6deg) scale(0.94)';
  const drift = reducedMotion ? 0 : -Math.min(18, elapsed * parallax);

  return (
    <figure
      className={`beat ${shown ? '' : 'beat-out'} ${className}`}
      style={{
        transform: shown
          ? `rotate(${rotate}deg) translate3d(0, ${drift}px, 0)`
          : hiddenTransform,
        transitionDelay: `${Math.min(0.18, at * 0.04)}s`,
      }}
    >
      <button
        type="button"
        onClick={() => slot.kind === 'image' && onInspect?.(slot)}
        className={`group relative block w-full overflow-hidden border shadow-xl ${
          isLight ? 'border-black/15 bg-black/5' : 'border-white/18 bg-white/5'
        } ${aspectClass}`}
        aria-label={`Inspect ${slot.caption}`}
        tabIndex={onInspect ? 0 : -1}
      >
        {slot.src && (
          <img
            src={slot.src}
            alt={slot.alt}
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${
              slot.objectPosition === 'top'
                ? 'object-top'
                : slot.objectPosition === 'bottom'
                  ? 'object-bottom'
                  : 'object-center'
            } ${!reducedMotion && !isPaused ? 'animate-cinema-push' : ''}`}
            style={isPaused ? { animationPlayState: 'paused' } : undefined}
          />
        )}
        {showCaption && (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2.5 pt-6 pb-2 text-left text-[10px] leading-tight text-white/90">
            {slot.caption}
          </span>
        )}
      </button>
    </figure>
  );
}

interface ConfettiProps {
  active: boolean;
  count?: number;
  colors: string[];
  className?: string;
}

export function Confetti({ active, count = 18, colors, className = '' }: ConfettiProps) {
  if (!active) return null;
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => {
        const left = (i * 19 + 7) % 100;
        const top = (i * 31 + 11) % 55;
        const dx = ((i * 37) % 140) - 70;
        const dy = 130 + ((i * 53) % 170);
        const rot = ((i * 97) % 540) - 270;
        const size = 6 + (i % 4) * 2;
        return (
          <span
            key={i}
            className="absolute block"
            style={
              {
                left: `${left}%`,
                top: `${top}%`,
                width: `${size}px`,
                height: `${size * (i % 2 ? 1 : 0.45)}px`,
                backgroundColor: colors[i % colors.length],
                borderRadius: i % 3 === 0 ? '50%' : '1px',
                '--tt-dx': `${dx}px`,
                '--tt-dy': `${dy}px`,
                '--tt-rot': `${rot}deg`,
                animation: `tt-confetti 1.7s cubic-bezier(0.2, 0.7, 0.3, 1) ${(i % 6) * 0.05}s both`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

interface FloatingWordProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  delay?: number;
}

export function FloatingWord({ children, className = '', style, delay = 0 }: FloatingWordProps) {
  return (
    <span
      className={`animate-tt-float pointer-events-none select-none ${className}`}
      style={{ animationDelay: `${delay}s`, ...style }}
    >
      {children}
    </span>
  );
}

export function AmbientShapes({
  accent,
  isLight,
  elapsed,
}: {
  accent: string;
  isLight: boolean;
  elapsed: number;
}) {
  const drift = Math.min(40, elapsed * 1.4);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute -top-24 -left-20 h-64 w-64 rounded-full blur-3xl sm:h-96 sm:w-96"
        style={{
          backgroundColor: accent,
          opacity: isLight ? 0.14 : 0.16,
          transform: `translate3d(${drift}px, ${drift * 0.6}px, 0)`,
        }}
      />
      <div
        className="absolute -right-24 bottom-[-12%] h-72 w-72 rounded-full blur-3xl sm:h-[28rem] sm:w-[28rem]"
        style={{
          backgroundColor: accent,
          opacity: isLight ? 0.1 : 0.12,
          transform: `translate3d(${-drift * 0.8}px, ${-drift * 0.5}px, 0)`,
        }}
      />
      <div
        className="animate-tt-spin-slow absolute top-[12%] right-[8%] hidden h-40 w-40 rounded-full border border-dashed sm:block"
        style={{ borderColor: accent, opacity: isLight ? 0.22 : 0.18 }}
      />
    </div>
  );
}

export function ChapterInterstitial({
  code,
  title,
  accent,
  canvasColor,
  isLight,
  elapsed,
}: {
  code: string;
  title: string;
  accent: string;
  canvasColor: string;
  isLight: boolean;
  elapsed: number;
}) {
  const duration = 1.45;
  if (elapsed >= duration) return null;
  const t = Math.min(1, elapsed / duration);
  const opacity = t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.45);
  const shift = -t * 46;
  const scale = 1 + t * 0.08;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: canvasColor, opacity }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${accent}33, transparent 62%)`,
        }}
      />
      <div
        className="relative flex flex-col items-center px-6 text-center"
        style={{ transform: `translate3d(0, ${shift}px, 0) scale(${scale})` }}
      >
        <span
          className="font-display text-[clamp(4.5rem,20vw,10rem)] leading-none font-bold tabular-nums"
          style={{ color: accent }}
        >
          {code}
        </span>
        <span
          className="font-display mt-2 max-w-[90vw] text-[clamp(1.1rem,4vw,2.2rem)] font-semibold tracking-[-0.02em] uppercase"
          style={{ color: isLight ? '#12131A' : '#F8FAFF' }}
        >
          {title}
        </span>
        <span
          className="mt-4 block h-1 rounded-full"
          style={{ width: `${30 + t * 160}px`, backgroundColor: accent }}
        />
      </div>
    </div>
  );
}
