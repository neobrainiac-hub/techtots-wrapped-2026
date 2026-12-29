import type { FilmPhase } from '../hooks/useFilmPlayer';
import type {
  FilmExperienceContent,
  FilmScene,
  MediaSlot,
} from '../types/wrapped';
import { NarrationCaption } from './NarrationCaption';
import { ChapterInterstitial } from './scenes/StagePrimitives';
import type { SceneProps } from './scenes/SceneProps';
import {
  IdeaOpeningScene,
  ProgrammeScene,
  SnapshotScene,
} from './scenes/ChapterOneTwo';
import { EasterContributorScene } from './scenes/EasterContributorScene';
import {
  MemberRevealScene,
  PeopleCollectiveScene,
  PeopleOpeningScene,
  StatCertificatesScene,
  StatCommunityScene,
  StatDaysScene,
  StatSingleScene,
  StatSplitScene,
} from './scenes/ChapterThreeFour';
import {
  AchievementScene,
  AwardRevealScene,
  BehindScenesScene,
  ChallengeScene,
  ClosingFinaleScene,
  ExpansionScene,
  TechTotsGenScene,
} from './scenes/ChapterFiveToEight';

interface CinemaSceneStageProps {
  content: FilmExperienceContent;
  scene: FilmScene;
  sceneElapsedSec: number;
  activeCaptionText: string | null;
  activeSpeaker?: string;
  showCaptions: boolean;
  phase: FilmPhase;
  isPaused: boolean;
  reducedMotion: boolean;
  onInspectMedia: (slot: MediaSlot) => void;
  onReplayFilm: () => void;
  onOpenChapters: () => void;
}

export function CinemaSceneStage({
  content,
  scene,
  sceneElapsedSec,
  activeCaptionText,
  activeSpeaker,
  showCaptions,
  phase,
  isPaused,
  reducedMotion,
  onInspectMedia,
  onReplayFilm,
  onOpenChapters,
}: CinemaSceneStageProps) {
  const isLight = scene.surfaceTheme === 'light';
  const chapter = content.chapters.find((c) => c.id === scene.chapterId);
  const isChapterStart = Boolean(chapter && Math.abs(chapter.startSec - scene.startSec) < 0.02);

  const sceneProps: SceneProps = {
    content,
    scene,
    elapsedSec: sceneElapsedSec,
    isPaused,
    reducedMotion,
    onInspectMedia,
  };

  return (
    <main
      className="relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip px-4 pt-[calc(4.25rem+env(safe-area-inset-top))] pb-[calc(6.25rem+env(safe-area-inset-bottom))] transition-colors duration-700 sm:px-10 sm:pt-24 sm:pb-28"
      style={{
        backgroundColor: scene.canvasColor,
        color: isLight ? '#12131A' : '#F8FAFF',
      }}
      aria-live="polite"
    >
      {/* Subtle architectural background texture */}
      <div
        className={`pointer-events-none absolute inset-0 opacity-45 ${
          isLight ? 'editorial-grid-dark' : 'editorial-grid-bg'
        }`}
        aria-hidden="true"
      />
      {!isLight && (
        <div className="cinema-vignette pointer-events-none absolute inset-0" aria-hidden="true" />
      )}

      {/* Scene Content Stage */}
      <div
        key={scene.id}
        className="animate-scene-dissolve relative z-10 mx-auto my-auto flex w-full max-w-[1320px] flex-1 flex-col justify-center py-2 sm:py-4"
      >
        {scene.kind === 'c1-idea' && <IdeaOpeningScene {...sceneProps} />}
        {scene.kind === 'c1-snapshot' && <SnapshotScene {...sceneProps} />}
        {scene.kind === 'c2-programme' && <ProgrammeScene {...sceneProps} />}
        {scene.kind === 'c2-contributor' && <EasterContributorScene {...sceneProps} />}
        {scene.kind === 'c3-stat-single' && <StatSingleScene {...sceneProps} />}
        {scene.kind === 'c3-stat-days' && <StatDaysScene {...sceneProps} />}
        {scene.kind === 'c3-stat-split' && <StatSplitScene {...sceneProps} />}
        {scene.kind === 'c3-stat-community' && <StatCommunityScene {...sceneProps} />}
        {scene.kind === 'c3-stat-certificates' && <StatCertificatesScene {...sceneProps} />}
        {scene.kind === 'c4-opening' && <PeopleOpeningScene {...sceneProps} />}
        {scene.kind === 'c4-member' && <MemberRevealScene {...sceneProps} />}
        {scene.kind === 'c4-collective' && <PeopleCollectiveScene {...sceneProps} />}
        {scene.kind === 'c5-award' && <AwardRevealScene {...sceneProps} />}
        {scene.kind === 'c6-behind' && <BehindScenesScene {...sceneProps} />}
        {scene.kind === 'c6-techtotsgen' && <TechTotsGenScene {...sceneProps} />}
        {scene.kind === 'c7-achievement' && <AchievementScene {...sceneProps} />}
        {scene.kind === 'c7-challenge' && <ChallengeScene {...sceneProps} />}
        {scene.kind === 'c8-expansion' && <ExpansionScene {...sceneProps} />}
        {scene.kind === 'c8-closing' && (
          <ClosingFinaleScene
            {...sceneProps}
            phase={phase}
            onReplayFilm={onReplayFilm}
            onOpenChapters={onOpenChapters}
          />
        )}
      </div>

      {/* Synchronized Documentary Narration Subtitle Bar */}
      <div className="relative z-10 mt-3">
        <NarrationCaption
          text={activeCaptionText}
          speaker={activeSpeaker}
          visible={showCaptions}
          theme={scene.surfaceTheme}
        />
      </div>

      {/* Playful animated chapter interstitial on the first frame of each chapter */}
      {isChapterStart && !reducedMotion && phase === 'playing' && (
        <ChapterInterstitial
          code={scene.chapterNumber}
          title={scene.chapterTitle}
          accent={scene.accentColor}
          canvasColor={scene.canvasColor}
          isLight={isLight}
          elapsed={sceneElapsedSec}
        />
      )}
    </main>
  );
}
