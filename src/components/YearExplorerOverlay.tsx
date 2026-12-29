import { gsap } from 'gsap';
import { X } from 'lucide-react';
import { useCallback, useRef } from 'react';
import { useGsapEntrance } from '../hooks/useGsapEntrance';
import type {
  FilmChapterSummary,
  FilmExperienceContent,
} from '../types/wrapped';

interface YearExplorerOverlayProps {
  isOpen: boolean;
  chapters: FilmChapterSummary[];
  numbersSummary: FilmExperienceContent['numbersSummary'];
  activeChapterIndex: number;
  reducedMotion: boolean;
  onClose: () => void;
  onSelectChapter: (index: number) => void;
  onReturnToPremiere: () => void;
  onToggleReducedMotion: () => void;
}

function formatSec(sec: number): string {
  const total = Math.round(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function YearExplorerOverlay({
  isOpen,
  chapters,
  numbersSummary,
  activeChapterIndex,
  reducedMotion,
  onClose,
  onSelectChapter,
  onReturnToPremiere,
  onToggleReducedMotion,
}: YearExplorerOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  // GSAP chapter menu: the overlay fades up, then the cards step in.
  const buildEntrance = useCallback((timeline: gsap.core.Timeline, root: HTMLElement) => {
    const items = gsap.utils.toArray<HTMLElement>('[data-explorer-item]', root);

    timeline.fromTo(
      root,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.32, ease: 'power2.out', clearProps: 'opacity,visibility' }
    );
    timeline.fromTo(
      items,
      { autoAlpha: 0, y: 18 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.045,
        clearProps: 'transform,opacity,visibility',
      },
      0.08
    );
  }, []);

  useGsapEntrance(overlayRef, buildEntrance, { reducedMotion, playKey: isOpen });

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex flex-col bg-[#070B18]/97 text-[#F8FAFF] backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="TechTots Wrapped 2026 chapter explorer"
    >
      <div className="border-b border-white/12 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-16 sm:px-8 lg:px-10">
          <div className="flex items-center gap-2.5 text-xs sm:gap-3 sm:text-sm">
            <span className="font-display font-semibold text-[#F8FAFF]">
              TechTots Wrapped 2026
            </span>
            <span className="text-white/30" aria-hidden="true">
              ·
            </span>
            <span className="text-white/65">{chapters.length} Chapters</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] items-center gap-1.5 px-2.5 text-xs font-medium text-[#A9C4FF] transition-colors hover:text-[#F8FAFF] sm:gap-2 sm:px-3 sm:text-sm"
            aria-label="Close chapter explorer"
          >
            <span>Close</span>
            <X className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="editorial-scroll flex-1 overflow-y-auto pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-12 lg:px-10">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {chapters.map((ch, idx) => {
              const isCurrent = idx === activeChapterIndex;
              return (
                <button
                  key={ch.id}
                  type="button"
                  data-explorer-item
                  onClick={() => onSelectChapter(idx)}
                  className={`group flex min-h-[108px] flex-col justify-between border p-4 text-left transition-transform duration-200 hover:-translate-y-0.5 sm:min-h-[144px] sm:p-5 ${
                    isCurrent
                      ? 'border-[#2F6BFF] bg-white/[0.08]'
                      : 'border-white/12 bg-white/[0.025] hover:border-white/30 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="tabular-nums text-[11px] text-white/60 sm:text-xs">
                      Chapter {ch.code} · {formatSec(ch.startSec)}
                    </span>
                    <span
                      className="h-3 w-6 border border-white/18"
                      style={{ backgroundColor: ch.canvasColor }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-4 sm:mt-6">
                    <h3 className="font-display text-lg font-semibold leading-tight text-[#F8FAFF] sm:text-xl">
                      {ch.title}
                    </h3>
                    <p className="mt-1 text-xs text-white/65 sm:mt-1.5">{ch.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 2026 Highlights Summary */}
          <div
            data-explorer-item
            className="mt-10 border border-white/14 bg-white/[0.03] p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
              <h3 className="font-display text-sm font-semibold text-[#F8FAFF]">
                2026 at a Glance
              </h3>
              <span className="text-xs text-white/60">
                {numbersSummary.totalProgrammes} major programmes · {numbersSummary.totalDays}{' '}
                programme days · {numbersSummary.activeCoreTeam} core contributors
              </span>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4 sm:gap-6">
              {numbersSummary.figures.map((fig) => (
                <div key={fig.id}>
                  <p className="font-display tabular-nums text-3xl font-semibold text-[#F8FAFF]">
                    {fig.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-white/85">{fig.label}</p>
                  <p className="mt-0.5 text-[11px] text-white/55">{fig.subtitle}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-xs leading-relaxed text-white/65">
              {numbersSummary.certificatesNote}
            </p>
          </div>

          {/* Reduced Motion, Premiere Return & Shortcut Bar */}
          <div
            data-explorer-item
            className="mt-8 flex flex-col gap-5 border-t border-white/10 pt-6 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span>Space play/pause</span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span>Arrows prev/next scene</span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span>1–8 jump chapter</span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span>C captions</span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span>M sound</span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span>F fullscreen</span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <span>R restart</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onReturnToPremiere}
                className="flex min-h-[38px] items-center border border-white/20 px-4 text-xs font-medium text-[#F8FAFF] transition-colors hover:border-white/45"
              >
                Premiere screen
              </button>

              <button
                type="button"
                onClick={onToggleReducedMotion}
                className="flex min-h-[38px] items-center gap-2 border border-white/20 px-4 text-xs font-medium text-[#F8FAFF] transition-colors hover:border-white/45"
                aria-pressed={reducedMotion}
              >
                <span>Reduced motion:</span>
                <span className={reducedMotion ? 'text-[#2F6BFF]' : 'text-white/70'}>
                  {reducedMotion ? 'On' : 'Off'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
