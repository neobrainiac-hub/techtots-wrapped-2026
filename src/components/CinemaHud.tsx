import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Rows3,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { FilmPhase } from '../hooks/useFilmPlayer';
import type {
  BrandConfig,
  FilmChapterSummary,
  FilmScene,
} from '../types/wrapped';

interface CinemaHudProps {
  brand: BrandConfig;
  phase: FilmPhase;
  chapters: FilmChapterSummary[];
  activeChapter: FilmChapterSummary;
  currentScene: FilmScene;
  filmTimeSec: number;
  totalDurationSec: number;
  isHudVisible: boolean;
  isPaused: boolean;
  isSoundOn: boolean;
  showCaptions: boolean;
  isAudioPanelOpen: boolean;
  isProjectorMode: boolean;
  onReturnToPremiere: () => void;
  onTogglePause: () => void;
  onPrevScene: () => void;
  onNextScene: () => void;
  onRestartFilm: () => void;
  onSeekToSec: (sec: number) => void;
  onJumpToChapter: (index: number) => void;
  onToggleSound: () => void;
  onToggleCaptions: () => void;
  onToggleAudioPanel: () => void;
  onToggleProjector: () => void;
  onOpenChapters: () => void;
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CinemaHud({
  brand,
  phase,
  chapters,
  activeChapter,
  currentScene,
  filmTimeSec,
  totalDurationSec,
  isHudVisible,
  isPaused,
  isSoundOn,
  showCaptions,
  isAudioPanelOpen,
  isProjectorMode,
  onReturnToPremiere,
  onTogglePause,
  onPrevScene,
  onNextScene,
  onRestartFilm,
  onSeekToSec,
  onJumpToChapter,
  onToggleSound,
  onToggleCaptions,
  onToggleAudioPanel,
  onToggleProjector,
  onOpenChapters,
}: CinemaHudProps) {
  const isLight = currentScene.surfaceTheme === 'light';
  const visible = isHudVisible || isPaused || phase === 'ended';

  const ink = isLight ? 'text-[#12131A]' : 'text-[#F8FAFF]';
  const muted = isLight ? 'text-[#12131A]/65' : 'text-[#F8FAFF]/68';
  const barSurface = isLight
    ? 'bg-[#FFFDF9]/88 border-black/10'
    : 'bg-[#050B1F]/84 border-white/12';
  const btnHover = isLight
    ? 'hover:bg-black/[0.06] hover:text-[#12131A]'
    : 'hover:bg-white/[0.08] hover:text-[#F8FAFF]';

  return (
    <>
      {/* Discreet Top Cinema Bar */}
      <header
        className={`fixed top-0 right-0 left-0 z-30 border-b pt-[env(safe-area-inset-top)] backdrop-blur-md transition-opacity duration-300 ${barSurface} ${
          visible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="mx-auto flex h-13 max-w-[1440px] items-center justify-between gap-2 px-3 sm:h-14 sm:gap-3 sm:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onReturnToPremiere}
              className={`shrink-0 font-display text-xs font-semibold tracking-wide transition-opacity hover:opacity-80 sm:text-sm ${ink}`}
              title="Return to premiere screen"
            >
              {brand.organisationName}
            </button>
            <span className={muted} aria-hidden="true">
              ·
            </span>
            <p className={`truncate text-xs sm:text-sm ${muted}`}>
              <span className={`tabular-nums font-semibold ${ink}`}>{activeChapter.code}</span>{' '}
              <span className="hidden sm:inline">{activeChapter.title}</span>
              <span className="sm:hidden">{currentScene.sceneLabel}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={onOpenChapters}
              className={`flex h-10 min-w-[40px] items-center justify-center gap-1.5 px-2 text-xs font-medium transition-colors sm:h-9 sm:px-2.5 ${muted} ${btnHover}`}
              aria-label="Open chapter index"
            >
              <Rows3 className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.7} aria-hidden="true" />
              <span className="hidden whitespace-nowrap sm:inline">Chapters</span>
            </button>

            <button
              type="button"
              onClick={onToggleCaptions}
              className={`flex h-10 w-10 items-center justify-center transition-colors sm:h-9 sm:w-9 ${
                showCaptions ? ink : muted
              } ${btnHover}`}
              aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
              aria-pressed={showCaptions}
              title="Toggle captions (C)"
            >
              <Subtitles className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              className={`flex h-10 w-10 items-center justify-center transition-colors sm:h-9 sm:w-9 ${
                isSoundOn ? ink : muted
              } ${btnHover}`}
              aria-label={isSoundOn ? 'Mute audio' : 'Unmute audio'}
              aria-pressed={isSoundOn}
              title="Mute / Unmute (M)"
            >
              {isSoundOn ? (
                <Volume2 className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleAudioPanel}
              className={`flex h-10 w-10 items-center justify-center transition-colors sm:h-9 sm:w-9 ${
                isAudioPanelOpen ? ink : muted
              } ${btnHover}`}
              aria-label="Soundtrack settings"
              aria-expanded={isAudioPanelOpen}
              title="Soundtrack settings"
            >
              <SlidersHorizontal className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.7} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleProjector}
              className={`flex h-10 w-10 items-center justify-center transition-colors sm:h-9 sm:w-9 ${muted} ${btnHover}`}
              aria-label={isProjectorMode ? 'Exit fullscreen' : 'Enter fullscreen'}
              title="Fullscreen (F)"
            >
              {isProjectorMode ? (
                <Minimize2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.7} aria-hidden="true" />
              ) : (
                <Maximize2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.7} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Discreet Bottom Film Scrub & Transport Bar */}
      <footer
        className={`fixed right-0 bottom-0 left-0 z-30 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md transition-opacity duration-300 ${barSurface} ${
          visible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="mx-auto flex max-w-[1440px] flex-col gap-1 px-3 pt-1.5 pb-2 sm:gap-2 sm:px-8 sm:pt-2.5 sm:pb-3">
          {/* Segmented 8-Chapter Continuous Scrub Bar */}
          <div className="relative flex h-6 w-full items-center gap-1 sm:h-5">
            {chapters.map((ch, idx) => {
              const segWidthPct =
                totalDurationSec > 0 ? (ch.durationSec / totalDurationSec) * 100 : 12.5;
              const segProgress =
                filmTimeSec <= ch.startSec
                  ? 0
                  : filmTimeSec >= ch.endSec
                    ? 1
                    : (filmTimeSec - ch.startSec) / ch.durationSec;

              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpToChapter(idx)}
                  style={{ width: `${segWidthPct}%` }}
                  className="group relative flex h-6 items-center sm:h-5"
                  title={`${ch.code} · ${ch.title}`}
                  aria-label={`Jump to chapter ${ch.code}: ${ch.title}`}
                >
                  <span
                    className={`block h-[4px] w-full overflow-hidden transition-all sm:h-[3px] sm:group-hover:h-[5px] ${
                      isLight ? 'bg-black/14' : 'bg-white/18'
                    }`}
                  >
                    <span
                      className="block h-full transition-[width] duration-100"
                      style={{
                        width: `${Math.round(segProgress * 1000) / 10}%`,
                        backgroundColor: currentScene.accentColor,
                      }}
                    />
                  </span>
                </button>
              );
            })}

            <input
              type="range"
              min={0}
              max={Math.max(1, totalDurationSec)}
              step={0.25}
              value={Math.min(totalDurationSec, filmTimeSec)}
              onChange={(e) => onSeekToSec(Number(e.target.value))}
              aria-label="Film timeline scrubber"
              className="absolute inset-0 h-6 w-full cursor-pointer opacity-0 sm:h-5"
            />
          </div>

          {/* Transport Controls Row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-0.5 sm:gap-1">
              <button
                type="button"
                onClick={onPrevScene}
                className={`flex h-10 w-10 items-center justify-center transition-colors sm:h-9 sm:w-9 ${muted} ${btnHover}`}
                aria-label="Previous scene"
                title="Previous scene (Left Arrow)"
              >
                <SkipBack className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.8} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onTogglePause}
                className={`flex h-10 items-center gap-1.5 px-2.5 text-xs font-semibold transition-colors sm:h-9 sm:gap-2 sm:px-3 ${ink} ${btnHover}`}
                aria-label={isPaused ? 'Resume film' : 'Pause film'}
                title="Play / Pause (Space)"
              >
                {isPaused || phase === 'ended' ? (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" strokeWidth={1.8} aria-hidden="true" />
                    <span className="whitespace-nowrap">
                      {phase === 'ended' ? 'Replay' : 'Play'}
                    </span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                    <span className="whitespace-nowrap">Pause</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onNextScene}
                className={`flex h-10 w-10 items-center justify-center transition-colors sm:h-9 sm:w-9 ${muted} ${btnHover}`}
                aria-label="Next scene"
                title="Next scene (Right Arrow)"
              >
                <SkipForward className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.8} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onRestartFilm}
                className={`flex h-10 w-10 items-center justify-center transition-colors sm:h-9 sm:w-9 ${muted} ${btnHover}`}
                aria-label="Restart film from beginning"
                title="Restart (R)"
              >
                <RotateCcw className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.7} aria-hidden="true" />
              </button>
            </div>

            <div className="flex min-w-0 items-center gap-3 text-xs">
              <span className={`hidden truncate sm:inline ${muted}`}>{currentScene.sceneLabel}</span>
              <span className={`shrink-0 tabular-nums ${ink}`}>
                {formatClock(filmTimeSec)}{' '}
                <span className={muted}>/ {formatClock(totalDurationSec)}</span>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
