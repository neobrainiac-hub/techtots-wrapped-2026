import { gsap } from 'gsap';
import { Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useGsapEntrance } from '../hooks/useGsapEntrance';
import type { BrandConfig, TileHighlightRegion } from '../types/wrapped';
import { YearTileMatrix } from './YearTileMatrix';

interface OpeningPremiereProps {
  brand: BrandConfig;
  totalDurationSec: number;
  chapterCount: number;
  isSoundOn: boolean;
  reducedMotion: boolean;
  sparkFacts: string[];
  onPlayFilm: () => void;
  onPreviewAudio: () => void;
  onOpenChapters: () => void;
}

const PREMIERE_TILES: TileHighlightRegion = {
  year: '2026',
  xStart: 0,
  xEnd: 1,
  mode: 'assemble',
  density: 1,
  activeDigits: [0, 1, 2, 3],
};

function formatRuntime(sec: number): string {
  const total = Math.round(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function OpeningPremiere({
  brand,
  totalDurationSec,
  chapterCount,
  isSoundOn,
  reducedMotion,
  sparkFacts,
  onPlayFilm,
  onPreviewAudio,
  onOpenChapters,
}: OpeningPremiereProps) {
  const [assembled, setAssembled] = useState(reducedMotion);
  const [sparkIndex, setSparkIndex] = useState(0);
  const [sparkTaps, setSparkTaps] = useState(0);
  const rootRef = useRef<HTMLElement>(null);
  const sparkTextRef = useRef<HTMLSpanElement>(null);
  const sparkIconRef = useRef<SVGSVGElement>(null);
  const hasSpark = sparkTaps > 0;

  useEffect(() => {
    if (reducedMotion) {
      setAssembled(true);
      return;
    }
    const timer = window.setTimeout(() => setAssembled(true), 120);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  // GSAP opening choreography: premiere bar, tile hero, then the headline stack.
  const buildEntrance = useCallback((timeline: gsap.core.Timeline, root: HTMLElement) => {
    const header = root.querySelector<HTMLElement>('[data-premiere-header]');
    const tiles = root.querySelector<HTMLElement>('[data-premiere-tiles]');
    const footer = root.querySelector<HTMLElement>('[data-premiere-footer]');
    const rise = gsap.utils.toArray<HTMLElement>('[data-premiere-rise]', root);

    if (header) {
      timeline.fromTo(
        header,
        { autoAlpha: 0, y: -12 },
        { autoAlpha: 1, y: 0, duration: 0.6, clearProps: 'transform,opacity,visibility' },
        0
      );
    }
    if (tiles) {
      timeline.fromTo(
        tiles,
        { autoAlpha: 0, scale: 0.97 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.9,
          ease: 'power2.out',
          clearProps: 'transform,opacity,visibility',
        },
        0.05
      );
    }
    timeline.fromTo(
      rise,
      { autoAlpha: 0, y: 26 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.78,
        stagger: 0.11,
        clearProps: 'transform,opacity,visibility',
      },
      0.12
    );
    if (footer) {
      timeline.fromTo(
        footer,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.7, clearProps: 'opacity,visibility' },
        0.6
      );
    }
  }, []);

  useGsapEntrance(rootRef, buildEntrance, { reducedMotion });

  // Each tap pops the new 2026 highlight into place.
  useLayoutEffect(() => {
    const element = sparkTextRef.current;
    if (!element || !hasSpark) return;
    const tween = reducedMotion
      ? gsap.fromTo(element, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 })
      : gsap.fromTo(
          element,
          { autoAlpha: 0, scale: 0.62, y: 22, rotate: -5 },
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            rotate: 0,
            duration: 0.62,
            ease: 'back.out(1.7)',
            clearProps: 'transform,opacity,visibility',
          }
        );
    return () => {
      tween.kill();
    };
  }, [sparkIndex, hasSpark, reducedMotion]);

  // The spark icon keeps a gentle GSAP wiggle once the first highlight is out.
  useLayoutEffect(() => {
    const icon = sparkIconRef.current;
    if (!icon || !hasSpark || reducedMotion) return;
    const tween = gsap.to(icon, {
      rotate: 6,
      duration: 1.2,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
    return () => {
      tween.kill();
      gsap.set(icon, { clearProps: 'transform' });
    };
  }, [hasSpark, reducedMotion]);

  return (
    <section
      ref={rootRef}
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip bg-[#050B1F] px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] text-[#F8FAFF] sm:px-10 sm:py-10"
      aria-label="TechTots Wrapped 2026 premiere screen"
    >
      {/* Subtle architectural atmosphere */}
      <div className="editorial-grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="cinema-vignette pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Top premiere bar */}
      <header
        data-premiere-header
        className="relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between gap-2 sm:gap-4"
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {brand.logoSrc ? (
            <img
              src={brand.logoSrc}
              alt={brand.organisationName}
              className="h-5 w-auto shrink-0 object-contain sm:h-6"
            />
          ) : (
            <span className="font-display shrink-0 text-sm font-semibold tracking-wide text-[#F8FAFF]">
              {brand.organisationName}
            </span>
          )}
          <span className="text-[#A9C4FF]/35" aria-hidden="true">
            ·
          </span>
          <span className="truncate text-[10px] tracking-[0.14em] text-[#A9C4FF]/78 uppercase sm:text-xs sm:tracking-[0.16em]">
            Year in Review
          </span>
        </div>

        <button
          type="button"
          onClick={onPreviewAudio}
          className={`flex min-h-[40px] shrink-0 items-center gap-1.5 border px-2.5 text-[11px] font-medium transition-colors sm:gap-2 sm:px-3.5 sm:text-xs ${
            isSoundOn
              ? 'border-[#2F6BFF] bg-[#2F6BFF]/20 text-[#F8FAFF]'
              : 'border-white/16 text-[#A9C4FF] hover:border-white/40 hover:text-[#F8FAFF]'
          }`}
          aria-pressed={isSoundOn}
        >
          {isSoundOn ? (
            <Volume2 className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
          )}
          <span className="whitespace-nowrap sm:hidden">
            {isSoundOn ? 'Beat on' : 'Soundtrack'}
          </span>
          <span className="hidden whitespace-nowrap sm:inline">
            {isSoundOn ? 'Soundtrack on' : 'Preview soundtrack'}
          </span>
        </button>
      </header>

      {/* Center hero composition */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-[1120px] flex-col items-center py-4 text-center sm:py-8">
        <div data-premiere-tiles className="mb-5 w-full max-w-[min(100%,680px)] sm:mb-9">
          <YearTileMatrix
            tileState={PREMIERE_TILES}
            isAssembled={assembled}
            variant="hero"
            reducedMotion={reducedMotion}
          />
        </div>

        <p
          data-premiere-rise
          className="text-xs font-semibold tracking-[0.28em] text-[#A9C4FF] uppercase sm:text-sm"
        >
          TECHTOTS
        </p>

        <h1
          data-premiere-rise
          className="font-display mt-2 text-[clamp(2.35rem,8.5vw,5.2rem)] leading-[0.95] font-semibold tracking-[-0.03em] text-[#F8FAFF] sm:mt-3"
        >
          WRAPPED {brand.filmYear}
        </h1>

        <div
          data-premiere-rise
          className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold tracking-[0.14em] text-[#F8FAFF]/90 uppercase sm:mt-6 sm:gap-x-4 sm:text-base sm:tracking-[0.16em]"
        >
          {brand.openingSupportingLines.map((line, idx) => (
            <span key={line} className="inline-flex items-center gap-3 sm:gap-4">
              <span>{line}</span>
              {idx < brand.openingSupportingLines.length - 1 && (
                <span className="h-1 w-1 bg-[#2F6BFF]" aria-hidden="true" />
              )}
            </span>
          ))}
        </div>

        {/* Playful opening interaction — tap to reveal a 2026 spark */}
        {sparkFacts.length > 0 && (
          <button
            type="button"
            data-testid="spark-fact-button"
            data-premiere-rise
            onClick={() => {
              setSparkIndex((i) => (i + 1) % sparkFacts.length);
              setSparkTaps((t) => t + 1);
            }}
            className="group relative mt-6 inline-flex min-h-[44px] items-center gap-2.5 border border-[#C9F26B]/45 bg-[#C9F26B]/10 px-4 py-2 text-xs font-semibold text-[#F8FAFF] transition-all duration-300 hover:border-[#C9F26B] hover:bg-[#C9F26B]/20 sm:mt-8 sm:text-sm"
            aria-label="Tap to reveal a 2026 highlight"
          >
            <Sparkles
              ref={sparkIconRef}
              className="h-4 w-4 shrink-0 text-[#C9F26B]"
              aria-hidden="true"
            />
            <span ref={sparkTextRef} className="whitespace-nowrap">
              {sparkFacts[sparkIndex]}
            </span>
            <span className="hidden text-[10px] font-medium tracking-[0.12em] text-[#A9C4FF]/70 uppercase sm:inline">
              · tap again
            </span>
          </button>
        )}

        {/* Primary Premiere Action */}
        <div
          data-premiere-rise
          className="mt-6 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:mt-8 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4"
        >
          <button
            type="button"
            onClick={onPlayFilm}
            className="group flex min-h-[52px] items-center justify-center gap-3 bg-[#2F6BFF] px-8 text-xs font-semibold tracking-[0.14em] text-[#F8FAFF] uppercase shadow-[0_18px_50px_rgba(47,107,255,0.38)] transition-all duration-300 hover:bg-[#3F78FF] hover:shadow-[0_22px_60px_rgba(47,107,255,0.52)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F8FAFF] sm:min-h-[56px] sm:gap-3.5 sm:px-9 sm:text-sm"
          >
            <Play
              className="h-4 w-4 fill-current transition-transform duration-300 group-hover:translate-x-0.5"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <span>PLAY THE FILM</span>
          </button>

          <button
            type="button"
            onClick={onOpenChapters}
            className="flex min-h-[46px] items-center justify-center border border-white/18 bg-white/[0.03] px-5 text-xs font-medium tracking-[0.14em] text-[#A9C4FF] uppercase transition-colors hover:border-white/40 hover:text-[#F8FAFF] sm:min-h-[56px] sm:px-6"
          >
            Chapters ({chapterCount})
          </button>
        </div>
      </main>

      {/* Subtle footer metadata */}
      <footer
        data-premiere-footer
        className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-white/10 pt-3 text-[11px] text-[#A9C4FF]/65 sm:pt-4 sm:text-xs"
      >
        <span>{brand.tagline}</span>
        <span className="tabular-nums">
          {formatRuntime(totalDurationSec)} · {chapterCount} Chapters · Narrated film · Electronic soundtrack
        </span>
      </footer>
    </section>
  );
}
