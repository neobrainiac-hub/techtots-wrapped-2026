import { Play, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { BrandConfig, TileHighlightRegion } from '../types/wrapped';
import { YearTileMatrix } from './YearTileMatrix';

interface OpeningPremiereProps {
  brand: BrandConfig;
  totalDurationSec: number;
  chapterCount: number;
  isSoundOn: boolean;
  reducedMotion: boolean;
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
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function OpeningPremiere({
  brand,
  totalDurationSec,
  chapterCount,
  isSoundOn,
  reducedMotion,
  onPlayFilm,
  onPreviewAudio,
  onOpenChapters,
}: OpeningPremiereProps) {
  const [assembled, setAssembled] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setAssembled(true);
      return;
    }
    const timer = window.setTimeout(() => setAssembled(true), 120);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <section
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip bg-[#050B1F] px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] text-[#F8FAFF] sm:px-10 sm:py-10"
      aria-label="TechTots Wrapped 2026 premiere screen"
    >
      {/* Subtle architectural atmosphere */}
      <div className="editorial-grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="cinema-vignette pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Top premiere bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between gap-2 sm:gap-4">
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
        <div className="mb-5 w-full max-w-[min(100%,680px)] sm:mb-9">
          <YearTileMatrix
            tileState={PREMIERE_TILES}
            isAssembled={assembled}
            variant="hero"
            reducedMotion={reducedMotion}
          />
        </div>

        <p className="animate-kinetic-rise text-xs font-semibold tracking-[0.28em] text-[#A9C4FF] uppercase sm:text-sm">
          TECHTOTS
        </p>

        <h1 className="animate-kinetic-rise-delay font-display mt-2 text-[clamp(2.35rem,8.5vw,5.2rem)] leading-[0.95] font-semibold tracking-[-0.03em] text-[#F8FAFF] sm:mt-3">
          WRAPPED {brand.filmYear}
        </h1>

        <div className="animate-kinetic-rise-late mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold tracking-[0.14em] text-[#F8FAFF]/90 uppercase sm:mt-6 sm:gap-x-4 sm:text-base sm:tracking-[0.16em]">
          {brand.openingSupportingLines.map((line, idx) => (
            <span key={line} className="inline-flex items-center gap-3 sm:gap-4">
              <span>{line}</span>
              {idx < brand.openingSupportingLines.length - 1 && (
                <span className="h-1 w-1 bg-[#2F6BFF]" aria-hidden="true" />
              )}
            </span>
          ))}
        </div>

        {/* Primary Premiere Action */}
        <div className="animate-kinetic-rise-late mt-7 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:mt-10 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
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
      <footer className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-white/10 pt-3 text-[11px] text-[#A9C4FF]/65 sm:pt-4 sm:text-xs">
        <span>{brand.tagline}</span>
        <span className="tabular-nums">
          {formatRuntime(totalDurationSec)} · {chapterCount} Chapters · Narrated film · Electronic soundtrack
        </span>
      </footer>
    </section>
  );
}
