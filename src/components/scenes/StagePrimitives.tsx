import { gsap } from 'gsap';
import { useCallback, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useFilmTimeline } from '../../hooks/useFilmTimeline';
import type { MediaSlot, SurfaceTheme } from '../../types/wrapped';

export function lineStart(scene: { scriptLines: { startOffsetSec: number }[] }, index: number, fallback: number): number {
  return scene.scriptLines[index]?.startOffsetSec ?? fallback;
}

export function lineEnd(scene: { scriptLines: { endOffsetSec: number }[] }, index: number, fallback: number): number {
  return scene.scriptLines[index]?.endOffsetSec ?? fallback;
}

const BEAT_HIDDEN: Record<'up' | 'down' | 'left' | 'right' | 'scale' | 'slam', gsap.TweenVars> = {
  up: { y: 28 },
  down: { y: -28 },
  left: { x: -38, scale: 0.96 },
  right: { x: 38, scale: 0.96 },
  scale: { scale: 0.72, rotate: -3 },
  slam: { scale: 1.5 },
};

interface BeatProps {
  at: number;
  elapsed: number;
  reducedMotion: boolean;
  from?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'slam';
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Narration-timed reveal, animated by GSAP on the film clock. */
export function Beat({
  at,
  elapsed,
  reducedMotion,
  from = 'up',
  className = '',
  style,
  children,
}: BeatProps) {
  const ref = useRef<HTMLDivElement>(null);

  const build = useCallback(
    (timeline: gsap.core.Timeline) => {
      timeline.fromTo(
        ref.current,
        { autoAlpha: 0, filter: 'blur(6px)', ...BEAT_HIDDEN[from] },
        {
          autoAlpha: 1,
          filter: 'blur(0px)',
          x: 0,
          y: 0,
          scale: 1,
          rotate: 0,
          duration: 0.7,
          ease: 'power3.out',
        },
        at
      );
    },
    [at, from]
  );

  useFilmTimeline(ref, build, elapsed, reducedMotion);

  return (
    <div ref={ref} className={className} style={style}>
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
  const ref = useRef<HTMLElement>(null);
  const isLight = theme === 'light';

  const build = useCallback(
    (timeline: gsap.core.Timeline) => {
      const tilt = from === 'left' ? -8 : from === 'right' ? 8 : from === 'scale' ? -6 : 6;
      const dx = from === 'left' ? -60 : from === 'right' ? 60 : 0;
      const dy = from === 'up' ? 44 : 20;

      timeline.fromTo(
        ref.current,
        {
          autoAlpha: 0,
          x: dx,
          y: dy,
          rotate: rotate + tilt,
          scale: from === 'scale' ? 0.68 : 0.94,
        },
        { autoAlpha: 1, x: 0, y: 0, rotate, scale: 1, duration: 0.85, ease: 'power3.out' },
        at
      );

      // Slow parallax drift once the photograph has landed.
      if (parallax > 0) {
        timeline.to(ref.current, { y: -18, duration: 18 / parallax, ease: 'none' }, at + 0.85);
      }
    },
    [at, from, rotate, parallax]
  );

  useFilmTimeline(ref, build, elapsed, reducedMotion);

  return (
    <figure ref={ref} className={className}>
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

function confettiMotion(index: number) {
  return {
    dx: ((index * 37) % 140) - 70,
    dy: 130 + ((index * 53) % 170),
    rot: ((index * 97) % 540) - 270,
  };
}

export function Confetti({ active, count = 18, colors, className = '' }: ConfettiProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const pieces = ref.current?.querySelectorAll<HTMLElement>('.confetti-piece');
    if (!active || !pieces?.length) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tweens: gsap.core.Tween[] = [];

    pieces.forEach((piece, index) => {
      const { dx, dy, rot } = confettiMotion(index);
      if (reduce) {
        gsap.set(piece, { opacity: 0 });
        return;
      }
      tweens.push(
        gsap.fromTo(
          piece,
          { x: 0, y: 0, rotate: 0, opacity: 1 },
          {
            x: dx,
            y: dy,
            rotate: rot,
            opacity: 0,
            duration: 1.7,
            delay: (index % 6) * 0.05,
            ease: 'power2.in',
          }
        )
      );
    });

    return () => tweens.forEach((tween) => tween.kill());
  }, [active, count]);

  if (!active) return null;

  return (
    <div
      ref={ref}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => {
        const size = 6 + (i % 4) * 2;
        return (
          <span
            key={i}
            className="confetti-piece absolute block"
            style={{
              left: `${(i * 19 + 7) % 100}%`,
              top: `${(i * 31 + 11) % 55}%`,
              width: `${size}px`,
              height: `${size * (i % 2 ? 1 : 0.45)}px`,
              backgroundColor: colors[i % colors.length],
              borderRadius: i % 3 === 0 ? '50%' : '1px',
            }}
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
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tween = gsap.to(ref.current, {
      y: -9,
      duration: 3.4,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      delay,
    });
    return () => {
      tween.kill();
    };
  }, [delay]);

  return (
    <span ref={ref} className={`pointer-events-none select-none ${className}`} style={style}>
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
  const ref = useRef<HTMLDivElement>(null);

  const build = useCallback((timeline: gsap.core.Timeline) => {
    timeline
      .to('.ambient-a', { x: 40, y: 24, duration: 30, ease: 'none' }, 0)
      .to('.ambient-b', { x: -32, y: -20, duration: 30, ease: 'none' }, 0)
      .to('.ambient-ring', { rotate: 360, duration: 60, ease: 'none' }, 0);
  }, []);

  useFilmTimeline(ref, build, elapsed);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="ambient-a absolute -top-24 -left-20 h-64 w-64 rounded-full blur-3xl sm:h-96 sm:w-96"
        style={{
          backgroundColor: accent,
          opacity: isLight ? 0.14 : 0.16,
        }}
      />
      <div
        className="ambient-b absolute -right-24 bottom-[-12%] h-72 w-72 rounded-full blur-3xl sm:h-[28rem] sm:w-[28rem]"
        style={{
          backgroundColor: accent,
          opacity: isLight ? 0.1 : 0.12,
        }}
      />
      <div
        className="ambient-ring absolute top-[12%] right-[8%] hidden h-40 w-40 rounded-full border border-dashed sm:block"
        style={{ borderColor: accent, opacity: isLight ? 0.22 : 0.18 }}
      />
    </div>
  );
}

const INTERSTITIAL_SEC = 1.45;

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
  const ref = useRef<HTMLDivElement>(null);

  const build = useCallback((timeline: gsap.core.Timeline) => {
    timeline
      .to('.ci-inner', { y: -46, scale: 1.08, duration: INTERSTITIAL_SEC, ease: 'none' }, 0)
      .fromTo('.ci-bar', { width: 30 }, { width: 190, duration: INTERSTITIAL_SEC, ease: 'none' }, 0)
      .to('.ci-fade', { autoAlpha: 0, duration: 0.65, ease: 'power1.in' }, 0.8);
  }, []);

  useFilmTimeline(ref, build, elapsed);

  if (elapsed >= INTERSTITIAL_SEC) return null;

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="ci-fade absolute inset-0 flex items-center justify-center" style={{ backgroundColor: canvasColor }}>
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${accent}33, transparent 62%)`,
          }}
        />
        <div className="ci-inner relative flex flex-col items-center px-6 text-center">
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
          <span className="ci-bar mt-4 block h-1 rounded-full" style={{ backgroundColor: accent }} />
        </div>
      </div>
    </div>
  );
}
