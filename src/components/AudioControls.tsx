import { gsap } from 'gsap';
import { Subtitles, Volume2, VolumeX, X } from 'lucide-react';
import { useCallback, useRef } from 'react';
import { useGsapEntrance } from '../hooks/useGsapEntrance';
import { audioEngine } from '../lib/audioEngine';
import type { DocumentaryMood } from '../types/wrapped';

interface AudioControlsProps {
  isOpen: boolean;
  isSoundOn: boolean;
  musicVolume: number;
  showCaptions: boolean;
  reducedMotion?: boolean;
  currentMood: DocumentaryMood;
  currentSceneId?: string;
  currentVoiceClipId?: string;
  onClose: () => void;
  onToggleSound: () => void;
  onVolumeChange: (next: number) => void;
  onToggleCaptions: () => void;
}

export function AudioControls({
  isOpen,
  isSoundOn,
  musicVolume,
  showCaptions,
  reducedMotion = false,
  currentMood,
  currentSceneId,
  currentVoiceClipId,
  onClose,
  onToggleSound,
  onVolumeChange,
  onToggleCaptions,
}: AudioControlsProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // GSAP drop-in for the settings menu: the panel settles, its rows follow.
  const buildEntrance = useCallback((timeline: gsap.core.Timeline, root: HTMLElement) => {
    const rows = gsap.utils.toArray<HTMLElement>('[data-audio-row]', root);

    timeline.fromTo(
      root,
      { autoAlpha: 0, y: -10, scale: 0.985 },
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.34,
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility',
      }
    );
    timeline.fromTo(
      rows,
      { autoAlpha: 0, y: 8 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.34,
        stagger: 0.05,
        clearProps: 'transform,opacity,visibility',
      },
      0.06
    );
  }, []);

  useGsapEntrance(panelRef, buildEntrance, { reducedMotion, playKey: isOpen });

  if (!isOpen) return null;

  const volumePercent = Math.round(musicVolume * 100);
  const status = audioEngine.getSourceStatus(currentMood, currentSceneId, currentVoiceClipId);

  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} aria-hidden="true" />

      <div
        ref={panelRef}
        className="fixed top-[calc(4rem+env(safe-area-inset-top))] right-3 left-3 z-40 mt-1 max-h-[calc(100dvh-5.5rem)] overflow-y-auto border border-[#A9C4FF]/20 bg-[#050B1F]/96 p-4 shadow-2xl backdrop-blur-xl sm:right-8 sm:left-auto sm:w-[336px] sm:p-5 lg:right-10"
        role="dialog"
        aria-label="Soundtrack & narration settings"
      >
        <div className="flex items-center justify-between border-b border-[#A9C4FF]/12 pb-3">
          <span className="font-display text-sm font-semibold text-[#F8FAFF]">
            Audio &amp; Narration
          </span>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center text-[#A9C4FF]/75 transition-colors hover:text-[#F8FAFF]"
            aria-label="Close audio settings"
          >
            <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-5">
          {/* Soundtrack On / Off */}
          <div data-audio-row className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F8FAFF]">
                {status.scoreMode === 'custom' ? 'AI instrumental soundtrack' : 'Instrumental groove engine'}
              </p>
              <p className="mt-0.5 text-xs text-[#A9C4FF]/72">
                {status.scoreMode === 'custom'
                  ? 'Original score · no vocals'
                  : `${status.character} · ${status.bpm} BPM`}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              className={`flex min-h-[38px] shrink-0 items-center gap-2 border px-3 text-xs font-medium transition-colors ${
                isSoundOn
                  ? 'border-[#2F6BFF] bg-[#2F6BFF]/20 text-[#F8FAFF]'
                  : 'border-[#A9C4FF]/20 text-[#A9C4FF] hover:border-[#A9C4FF]/45 hover:text-[#F8FAFF]'
              }`}
              aria-pressed={isSoundOn}
            >
              {isSoundOn ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span>On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" strokeWidth={1.6} aria-hidden="true" />
                  <span>Off</span>
                </>
              )}
            </button>
          </div>

          {/* Volume Slider */}
          <div data-audio-row className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="tt-music-volume" className="text-[#A9C4FF]/80">
                Master volume
              </label>
              <span className="tabular-nums text-[#F8FAFF]">{volumePercent}%</span>
            </div>
            <input
              id="tt-music-volume"
              type="range"
              min={0}
              max={100}
              step={1}
              value={volumePercent}
              onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
              className="cinema-slider w-full cursor-pointer"
            />
          </div>

          {/* Narration Captions Toggle */}
          <div
            data-audio-row
            className="flex items-center justify-between gap-4 border-t border-[#A9C4FF]/12 pt-4"
          >
            <div className="flex items-center gap-2.5">
              <Subtitles className="h-4 w-4 text-[#A9C4FF]/75" strokeWidth={1.6} aria-hidden="true" />
              <span className="text-sm text-[#F8FAFF]">Narration captions</span>
            </div>
            <button
              type="button"
              onClick={onToggleCaptions}
              className={`flex min-h-[36px] shrink-0 items-center border px-3 text-xs font-medium transition-colors ${
                showCaptions
                  ? 'border-[#2F6BFF] bg-[#2F6BFF]/20 text-[#F8FAFF]'
                  : 'border-[#A9C4FF]/20 text-[#A9C4FF] hover:border-[#A9C4FF]/45 hover:text-[#F8FAFF]'
              }`}
              aria-pressed={showCaptions}
            >
              {showCaptions ? 'Shown' : 'Hidden'}
            </button>
          </div>

          {/* Narrator & Music Mix Info */}
          <div
            data-audio-row
            className="flex flex-col gap-1.5 border-t border-[#A9C4FF]/12 pt-3 text-xs text-[#A9C4FF]/65"
          >
            <div className="flex items-center justify-between">
              <span>Narrator voice</span>
              <span className="text-[#A9C4FF]/90">{status.narratorVoiceName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Auto music ducking</span>
              <span className="text-[#A9C4FF]/90">
                {status.isDucking ? 'Ducked for narration' : 'Full groove'}
              </span>
            </div>
            {status.ttsError && (
              <p className="mt-1.5 border border-[#E2B96F]/30 bg-[#E2B96F]/10 p-2.5 text-[11px] leading-relaxed text-[#F8FAFF]/90">
                {status.ttsError}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
