import { AudioControls } from './components/AudioControls';
import { CinemaHud } from './components/CinemaHud';
import { CinemaSceneStage } from './components/CinemaSceneStage';
import { MediaLightbox } from './components/MediaLightbox';
import { OpeningPremiere } from './components/OpeningPremiere';
import { YearExplorerOverlay } from './components/YearExplorerOverlay';
import { filmContent } from './content/filmScript';
import { useFilmPlayer } from './hooks/useFilmPlayer';

export default function App() {
  const {
    brand,
    audio,
    numbersSummary,
    scenes,
    chapters,
    totalDurationSec,
  } = filmContent;

  const {
    phase,
    filmTimeSec,
    currentScene,
    sceneElapsedSec,
    activeChapter,
    activeScriptLine,
    isPaused,
    isSoundOn,
    audioError,
    isNarrationLoading,
    musicVolume,
    setMusicVolume,
    showCaptions,
    toggleCaptions,
    isProjectorMode,
    toggleProjectorMode,
    isChaptersOpen,
    setIsChaptersOpen,
    isAudioPanelOpen,
    setIsAudioPanelOpen,
    isHudVisible,
    revealHud,
    inspectedMedia,
    setInspectedMedia,
    reducedMotion,
    toggleReducedMotion,
    startFilm,
    previewOpeningAudio,
    retryAudio,
    toggleSound,
    togglePause,
    restartFilm,
    returnToPremiere,
    seekToSec,
    jumpToChapter,
    prevScene,
    nextScene,
  } = useFilmPlayer({
    scenes,
    chapters,
    totalDurationSec,
    audioManifest: audio,
  });

  return (
    <div
      className={`relative min-h-dvh w-full overflow-x-clip ${
        reducedMotion ? 'reduced-motion' : ''
      } ${isPaused ? 'paused-motion' : ''}`}
      onMouseMove={revealHud}
      onTouchStart={revealHud}
    >
      {phase === 'premiere' ? (
        <OpeningPremiere
          brand={brand}
          totalDurationSec={totalDurationSec}
          chapterCount={chapters.length}
          isSoundOn={isSoundOn}
          reducedMotion={reducedMotion}
          sparkFacts={[
            '3 programmes · 15 days · 3 core contributors',
            '20 · 30 · 6 participants across 2026',
            '65+ community reach',
            'Frostforge: Build with AI · Dec 16–19',
          ]}
          onPlayFilm={startFilm}
          onPreviewAudio={() => void previewOpeningAudio()}
          onOpenChapters={() => {
            setIsAudioPanelOpen(false);
            setIsChaptersOpen(true);
          }}
        />
      ) : (
        <>
          <CinemaSceneStage
            content={filmContent}
            scene={currentScene}
            sceneElapsedSec={sceneElapsedSec}
            activeCaptionText={activeScriptLine?.text ?? null}
            activeSpeaker={activeScriptLine?.speaker}
            showCaptions={showCaptions}
            phase={phase}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            onInspectMedia={setInspectedMedia}
            onReplayFilm={restartFilm}
            onOpenChapters={() => {
              setIsAudioPanelOpen(false);
              setIsChaptersOpen(true);
            }}
          />

          <CinemaHud
            brand={brand}
            phase={phase}
            chapters={chapters}
            activeChapter={activeChapter}
            currentScene={currentScene}
            filmTimeSec={filmTimeSec}
            totalDurationSec={totalDurationSec}
            isHudVisible={isHudVisible}
            isPaused={isPaused}
            isSoundOn={isSoundOn}
            showCaptions={showCaptions}
            isAudioPanelOpen={isAudioPanelOpen}
            isProjectorMode={isProjectorMode}
            onReturnToPremiere={returnToPremiere}
            onTogglePause={togglePause}
            onPrevScene={prevScene}
            onNextScene={nextScene}
            onRestartFilm={restartFilm}
            onSeekToSec={seekToSec}
            onJumpToChapter={jumpToChapter}
            onToggleSound={() => void toggleSound()}
            onToggleCaptions={toggleCaptions}
            onToggleAudioPanel={() => setIsAudioPanelOpen((o) => !o)}
            onToggleProjector={() => void toggleProjectorMode()}
            onOpenChapters={() => {
              setIsAudioPanelOpen(false);
              setIsChaptersOpen(true);
            }}
          />
        </>
      )}

      {/* Audio loading / playback problem notice */}
      {phase !== 'premiere' && (audioError || isNarrationLoading) && (
        audioError ? (
          <button
            type="button"
            data-testid="audio-status-banner"
            role="alert"
            onClick={retryAudio}
            className="fixed top-[calc(4.5rem+env(safe-area-inset-top))] left-1/2 z-50 w-[min(92vw,26rem)] -translate-x-1/2 cursor-pointer border border-[#FF7A6B]/45 bg-[#2A0B0B]/92 px-3 py-2 text-center text-[11px] leading-relaxed text-[#FFE3DE] backdrop-blur-md transition-colors hover:bg-[#3A1010]/95 sm:text-xs"
          >
            {audioError}
          </button>
        ) : (
          <div
            data-testid="audio-status-banner"
            role="status"
            className="pointer-events-none fixed top-[calc(4.5rem+env(safe-area-inset-top))] left-1/2 z-50 w-[min(92vw,26rem)] -translate-x-1/2 border border-[#A9C4FF]/25 bg-[#050B1F]/88 px-3 py-2 text-center text-[11px] leading-relaxed text-[#DCE7FF] backdrop-blur-md sm:text-xs"
          >
            Preparing narration…
          </div>
        )
      )}

      {/* Audio & Narration Settings Popover */}
      <AudioControls
        isOpen={isAudioPanelOpen}
        isSoundOn={isSoundOn}
        musicVolume={musicVolume}
        showCaptions={showCaptions}
        reducedMotion={reducedMotion}
        currentMood={phase === 'premiere' ? 'opening' : currentScene.mood}
        currentSceneId={phase === 'premiere' ? undefined : currentScene.id}
        currentVoiceClipId={phase === 'premiere' ? undefined : currentScene.voiceClipId}
        onClose={() => setIsAudioPanelOpen(false)}
        onToggleSound={() => void toggleSound()}
        onVolumeChange={setMusicVolume}
        onToggleCaptions={toggleCaptions}
      />

      {/* Full-Screen 8-Chapter Timeline Explorer */}
      <YearExplorerOverlay
        isOpen={isChaptersOpen}
        chapters={chapters}
        numbersSummary={numbersSummary}
        activeChapterIndex={activeChapter.index}
        reducedMotion={reducedMotion}
        onClose={() => setIsChaptersOpen(false)}
        onSelectChapter={jumpToChapter}
        onReturnToPremiere={returnToPremiere}
        onToggleReducedMotion={toggleReducedMotion}
      />

      {/* Authentic Media Lightbox */}
      <MediaLightbox slot={inspectedMedia} onClose={() => setInspectedMedia(null)} />
    </div>
  );
}
