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

      {/* Audio & Narration Settings Popover */}
      <AudioControls
        isOpen={isAudioPanelOpen}
        isSoundOn={isSoundOn}
        musicVolume={musicVolume}
        showCaptions={showCaptions}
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
