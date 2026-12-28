import { RotateCcw, Rows3 } from 'lucide-react';
import type { FilmPhase } from '../hooks/useFilmPlayer';
import type {
  FilmExperienceContent,
  FilmScene,
  MediaSlot,
  TileHighlightRegion,
  TilePalette,
} from '../types/wrapped';
import { KineticCounter } from './KineticCounter';
import { MediaSlotFrame } from './MediaSlotFrame';
import { NarrationCaption } from './NarrationCaption';
import { YearTileMatrix } from './YearTileMatrix';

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

const FINALE_PALETTE_2027: TilePalette = {
  accent: '#C9F26B',
  mid: '#A9C4FF',
  light: '#F8FAFF',
  dim: '#12285F',
  ambient: '#0C1F5C',
  bg: '#050B1F',
  halo: '#C9F26B',
};

const TILES_2026_FULL: TileHighlightRegion = {
  year: '2026',
  xStart: 0,
  xEnd: 1,
  mode: 'full',
  density: 1,
  activeDigits: [0, 1, 2, 3],
};

const TILES_2027_MORPH: TileHighlightRegion = {
  year: '2027',
  xStart: 0,
  xEnd: 1,
  mode: 'morph',
  density: 1,
  activeDigits: [0, 1, 2, 3],
};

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
  const sceneProgress = scene.durationSec > 0 ? Math.min(1, sceneElapsedSec / scene.durationSec) : 0;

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
        {scene.kind === 'c1-idea' && (
          <IdeaOpeningScene elapsedSec={sceneElapsedSec} reducedMotion={reducedMotion} />
        )}

        {scene.kind === 'c1-snapshot' && (
          <SnapshotScene
            content={content}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            sceneId={scene.id}
          />
        )}

        {scene.kind === 'c2-programme' && (
          <ProgrammeScene
            content={content}
            slug={scene.refId}
            sceneProgress={sceneProgress}
            elapsedSec={sceneElapsedSec}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            onInspectMedia={onInspectMedia}
          />
        )}

        {scene.kind === 'c3-stat-single' && (
          <StatSingleScene
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            sceneId={scene.id}
          />
        )}

        {scene.kind === 'c3-stat-days' && (
          <StatDaysScene
            programmes={content.programmes}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            sceneId={scene.id}
          />
        )}

        {scene.kind === 'c3-stat-split' && (
          <StatSplitScene
            content={content}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            sceneId={scene.id}
          />
        )}

        {scene.kind === 'c3-stat-community' && (
          <StatCommunityScene
            content={content}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            sceneId={scene.id}
          />
        )}

        {scene.kind === 'c3-stat-certificates' && (
          <StatCertificatesScene content={content} />
        )}

        {scene.kind === 'c4-opening' && (
          <PeopleOpeningScene
            people={content.people}
            elapsedSec={sceneElapsedSec}
            reducedMotion={reducedMotion}
          />
        )}

        {scene.kind === 'c4-member' && (
          <MemberRevealScene
            content={content}
            memberId={scene.refId}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            onInspectMedia={onInspectMedia}
          />
        )}

        {scene.kind === 'c4-collective' && (
          <PeopleCollectiveScene
            people={content.people}
            onInspectMedia={onInspectMedia}
          />
        )}

        {scene.kind === 'c5-award' && (
          <AwardRevealScene
            content={content}
            awardId={scene.refId}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            onInspectMedia={onInspectMedia}
          />
        )}

        {scene.kind === 'c6-behind' && (
          <BehindScenesScene
            beyond={content.beyond}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            onInspectMedia={onInspectMedia}
          />
        )}

        {scene.kind === 'c6-techtotsgen' && (
          <TechTotsGenScene
            beyond={content.beyond}
            onInspectMedia={onInspectMedia}
          />
        )}

        {scene.kind === 'c7-achievement' && (
          <AchievementScene recap={content.honestRecap} />
        )}

        {scene.kind === 'c7-challenge' && (
          <ChallengeScene
            recap={content.honestRecap}
            elapsedSec={sceneElapsedSec}
            reducedMotion={reducedMotion}
          />
        )}

        {scene.kind === 'c8-expansion' && (
          <ExpansionScene
            expansion={content.expansion}
            elapsedSec={sceneElapsedSec}
            reducedMotion={reducedMotion}
          />
        )}

        {scene.kind === 'c8-closing' && (
          <ClosingFinaleScene
            content={content}
            elapsedSec={sceneElapsedSec}
            phase={phase}
            reducedMotion={reducedMotion}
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
    </main>
  );
}

/* =========================================================================
   SCENE COMPOSITIONS (NARRATED + SPOTIFY WRAPPED ENERGY)
   ========================================================================= */

function IdeaOpeningScene({
  elapsedSec,
  reducedMotion,
}: {
  elapsedSec: number;
  reducedMotion: boolean;
}) {
  const showThemes = reducedMotion || elapsedSec >= 2.2;
  const showHeadline = reducedMotion || elapsedSec >= 4.5;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
      <div className="mb-6 w-full max-w-[min(100%,560px)] sm:mb-9">
        <YearTileMatrix
          tileState={TILES_2026_FULL}
          isAssembled
          variant="compact"
          reducedMotion={reducedMotion}
        />
      </div>

      <p className="animate-kinetic-rise text-xs font-semibold tracking-[0.26em] text-[#A9C4FF] uppercase sm:text-sm">
        CHAPTER 01 · THE YEAR WE MADE
      </p>

      <h1
        className="font-display mt-4 text-[clamp(2.3rem,8vw,5.4rem)] leading-[0.96] font-semibold tracking-[-0.03em] text-[#F8FAFF] transition-all duration-700"
        style={{
          opacity: showHeadline ? 1 : 0,
          transform: showHeadline ? 'translate3d(0,0,0)' : 'translate3d(0,18px,0)',
        }}
      >
        THIS WAS OUR 2026.
      </h1>

      <div
        className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-semibold tracking-[0.16em] text-[#A9C4FF] uppercase transition-all duration-700 sm:text-sm"
        style={{
          opacity: showThemes ? 1 : 0,
          transform: showThemes ? 'translate3d(0,0,0)' : 'translate3d(0,12px,0)',
        }}
      >
        <span>LEARNING</span>
        <span className="h-1 w-1 bg-[#2F6BFF]" aria-hidden="true" />
        <span>CREATIVITY</span>
        <span className="h-1 w-1 bg-[#2F6BFF]" aria-hidden="true" />
        <span>EXPERIMENTATION</span>
        <span className="h-1 w-1 bg-[#2F6BFF]" aria-hidden="true" />
        <span>GROWTH</span>
      </div>
    </div>
  );
}

function SnapshotScene({
  content,
  isPaused,
  reducedMotion,
  sceneId,
}: {
  content: FilmExperienceContent;
  isPaused: boolean;
  reducedMotion: boolean;
  sceneId: string;
}) {
  const { numbersSummary } = content;
  return (
    <div className="mx-auto w-full max-w-5xl">
      <p className="text-[11px] font-semibold tracking-[0.2em] text-[#A9C4FF] uppercase sm:text-xs">
        2026 AT A GLANCE
      </p>
      <h2 className="animate-kinetic-rise font-display mt-2 text-[clamp(2rem,6.5vw,4rem)] leading-[1.02] font-semibold tracking-[-0.025em] text-[#F8FAFF] sm:mt-3">
        A year built piece by piece.
      </h2>

      <div className="mt-8 grid grid-cols-1 gap-6 border-t border-white/14 pt-7 sm:mt-10 sm:grid-cols-3 sm:gap-8 sm:pt-8">
        <div className="animate-kinetic-rise">
          <p className="font-display text-[clamp(3.2rem,10vw,5.5rem)] leading-none font-semibold text-[#F8FAFF]">
            <KineticCounter
              target={numbersSummary.totalProgrammes}
              padLength={2}
              isPaused={isPaused}
              reducedMotion={reducedMotion}
              triggerKey={sceneId}
            />
          </p>
          <p className="mt-2.5 text-sm font-semibold text-[#A9C4FF] sm:text-base">
            Major programmes
          </p>
          <p className="mt-1 text-xs text-white/65">April · August · December</p>
        </div>

        <div className="animate-kinetic-rise-delay">
          <p className="font-display text-[clamp(3.2rem,10vw,5.5rem)] leading-none font-semibold text-[#2F6BFF]">
            <KineticCounter
              target={numbersSummary.totalDays}
              isPaused={isPaused}
              reducedMotion={reducedMotion}
              triggerKey={sceneId}
            />
          </p>
          <p className="mt-2.5 text-sm font-semibold text-[#A9C4FF] sm:text-base">
            Programme days
          </p>
          <p className="mt-1 text-xs text-white/65">4 + 7 + 4 days in motion</p>
        </div>

        <div className="animate-kinetic-rise-late">
          <p className="font-display text-[clamp(3.2rem,10vw,5.5rem)] leading-none font-semibold text-[#F8FAFF]">
            <KineticCounter
              target={numbersSummary.activeCoreTeam}
              padLength={2}
              isPaused={isPaused}
              reducedMotion={reducedMotion}
              triggerKey={sceneId}
            />
          </p>
          <p className="mt-2.5 text-sm font-semibold text-[#A9C4FF] sm:text-base">
            Active core team members
          </p>
          <p className="mt-1 text-xs text-white/65">Martha · Temple · Trinity</p>
        </div>
      </div>
    </div>
  );
}

function ProgrammeScene({
  content,
  slug,
  sceneProgress,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: {
  content: FilmExperienceContent;
  slug?: string;
  sceneProgress: number;
  elapsedSec: number;
  isPaused: boolean;
  reducedMotion: boolean;
  onInspectMedia: (slot: MediaSlot) => void;
}) {
  const programme =
    content.programmes.find((p) => p.slug === slug) ?? content.programmes[0];
  const isLight = programme.surfaceTheme === 'light';
  const tags = programme.tools ?? programme.highlights;

  const photoCount = programme.media.length;
  const activePhotoIdx =
    photoCount > 1 ? Math.min(photoCount - 1, Math.floor(sceneProgress * photoCount)) : 0;
  const primaryPhoto = programme.media[activePhotoIdx] ?? programme.media[0];
  const activeStatementIdx =
    programme.statements.length > 1 && !reducedMotion && elapsedSec >= 5.2 ? 1 : 0;

  return (
    <div className="mx-auto grid w-full max-w-[1260px] grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
      {/* Left Visual Narrative */}
      <div className="lg:col-span-6">
        <div
          className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold tracking-[0.14em] uppercase sm:gap-3 sm:text-xs sm:tracking-[0.16em]"
          style={{ color: programme.colors.accent }}
        >
          <span>{programme.monthLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{programme.dates}</span>
          <span aria-hidden="true">·</span>
          <span>{programme.durationLabel}</span>
        </div>

        <h2
          className="animate-kinetic-rise font-display mt-2 text-[clamp(1.85rem,6vw,4.1rem)] leading-[1.02] font-semibold tracking-[-0.025em] sm:mt-3"
          style={{ color: programme.colors.ink }}
        >
          {programme.name}
        </h2>

        <p
          key={`${programme.slug}-stmt-${activeStatementIdx}`}
          className="animate-kinetic-rise font-display mt-3 text-lg font-semibold tracking-[0.04em] uppercase sm:mt-5 sm:text-2xl"
          style={{ color: programme.colors.accent }}
        >
          {programme.statements[activeStatementIdx]}
        </p>

        <p
          className="animate-kinetic-rise-delay mt-2.5 max-w-xl text-xs leading-relaxed sm:mt-4 sm:text-base"
          style={{ color: programme.colors.muted }}
        >
          {programme.summary}
        </p>

        {programme.tools && (
          <p
            className="mt-4 text-[11px] font-semibold tracking-[0.16em] uppercase"
            style={{ color: programme.colors.accent }}
          >
            Tools featured · {programme.format}
          </p>
        )}

        <div className="animate-kinetic-rise-late mt-4 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="border px-2.5 py-1 text-[11px] font-medium sm:px-3 sm:py-1.5 sm:text-xs"
              style={{
                borderColor: programme.colors.border,
                color: programme.colors.ink,
                backgroundColor: isLight
                  ? 'rgba(255,255,255,0.48)'
                  : 'rgba(255,255,255,0.05)',
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        <div
          className="animate-kinetic-rise-late mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t pt-3.5 text-xs sm:mt-7 sm:pt-4"
          style={{ borderColor: programme.colors.border, color: programme.colors.muted }}
        >
          <span>{programme.certificateNote}</span>
          <span className="tabular-nums font-semibold" style={{ color: programme.colors.ink }}>
            {programme.participationFigure.value} participants
          </span>
        </div>
      </div>

      {/* Right Documentary Visual */}
      <div className="mx-auto w-full max-w-[460px] lg:col-span-6 lg:max-w-none">
        {primaryPhoto && (
          <MediaSlotFrame
            slot={primaryPhoto}
            theme={programme.surfaceTheme}
            kenBurns
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            onInspect={onInspectMedia}
          />
        )}

        {photoCount > 1 && (
          <div className="mt-2.5 grid grid-cols-3 gap-2 sm:mt-3">
            {programme.media.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onInspectMedia(m)}
                className="group relative aspect-[16/10] overflow-hidden border transition-opacity"
                style={{
                  borderColor:
                    idx === activePhotoIdx
                      ? programme.colors.accent
                      : programme.colors.border,
                  opacity: idx === activePhotoIdx ? 1 : 0.62,
                }}
                aria-label={`Inspect ${m.caption}`}
              >
                {m.src && (
                  <img
                    src={m.src}
                    alt={m.alt}
                    className={`h-full w-full object-cover ${
                      m.objectPosition === 'top' ? 'object-top' : 'object-center'
                    }`}
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatSingleScene({
  isPaused,
  reducedMotion,
  sceneId,
}: {
  isPaused: boolean;
  reducedMotion: boolean;
  sceneId: string;
}) {
  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
      <p className="text-[11px] font-semibold tracking-[0.22em] text-[#FFD166] uppercase sm:text-xs">
        THE YEAR IN NUMBERS · 01
      </p>
      <p className="animate-wrapped-pop font-display mt-3 text-[clamp(5.2rem,24vw,13.5rem)] leading-none font-semibold tracking-[-0.04em] text-[#F8FAFF] sm:mt-4">
        <KineticCounter
          target={3}
          padLength={2}
          durationMs={760}
          isPaused={isPaused}
          reducedMotion={reducedMotion}
          triggerKey={sceneId}
        />
      </p>
      <h2 className="animate-kinetic-rise font-display mt-2 text-[clamp(1.6rem,5vw,3.1rem)] font-semibold text-[#F8FAFF]">
        Major Programmes in 2026
      </h2>
      <p className="animate-kinetic-rise-delay mt-3 max-w-xl text-xs leading-relaxed text-[#A9C4FF] sm:mt-4 sm:text-base">
        Easter Takeover (April) · TechVerse 2.0 (August) · Frostforge Holiday Bootcamp 2.0 (December)
      </p>
    </div>
  );
}

function StatDaysScene({
  programmes,
  isPaused,
  reducedMotion,
  sceneId,
}: {
  programmes: FilmExperienceContent['programmes'];
  isPaused: boolean;
  reducedMotion: boolean;
  sceneId: string;
}) {
  return (
    <div className="mx-auto w-full max-w-4xl text-center">
      <p className="text-[11px] font-semibold tracking-[0.22em] text-[#FFD166] uppercase sm:text-xs">
        THE YEAR IN NUMBERS · 02
      </p>
      <p className="animate-wrapped-pop font-display mt-3 text-[clamp(4.8rem,22vw,12rem)] leading-none font-semibold tracking-[-0.04em] text-[#F8FAFF] sm:mt-4">
        <KineticCounter
          target={15}
          durationMs={860}
          isPaused={isPaused}
          reducedMotion={reducedMotion}
          triggerKey={sceneId}
        />
      </p>
      <h2 className="animate-kinetic-rise font-display mt-2 text-[clamp(1.5rem,4.5vw,2.9rem)] font-semibold text-[#F8FAFF]">
        Programme Days
      </h2>

      <div className="animate-kinetic-rise-delay mx-auto mt-6 grid max-w-2xl grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-3 sm:gap-4">
        {programmes.map((p) => (
          <div
            key={p.slug}
            className="flex items-center justify-between gap-4 border border-white/14 bg-white/[0.03] px-4 py-3.5 text-left sm:block sm:p-5"
          >
            <p className="font-display tabular-nums text-3xl font-semibold text-[#FFD166] sm:text-4xl">
              {p.durationDays} days
            </p>
            <div className="sm:mt-2">
              <p className="text-sm font-medium text-[#F8FAFF]">{p.shortName}</p>
              <p className="mt-0.5 text-xs text-white/60">{p.monthLabel}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatSplitScene({
  content,
  isPaused,
  reducedMotion,
  sceneId,
}: {
  content: FilmExperienceContent;
  isPaused: boolean;
  reducedMotion: boolean;
  sceneId: string;
}) {
  const programmeFigures = content.numbersSummary.figures.filter(
    (f) => f.programmeSlug
  );
  return (
    <div className="mx-auto w-full max-w-5xl">
      <p className="text-[11px] font-semibold tracking-[0.22em] text-[#E0432D] uppercase sm:text-xs">
        THE YEAR IN NUMBERS · 03
      </p>
      <h2 className="animate-kinetic-rise font-display mt-2 text-[clamp(1.7rem,5.5vw,3.5rem)] leading-[1.06] font-semibold tracking-[-0.025em] text-[#12131A] sm:mt-3">
        Programme participation across the year.
      </h2>

      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:mt-8 sm:grid-cols-3 sm:gap-5">
        {programmeFigures.map((fig) => {
          const widthPct =
            fig.numericValue === 30 ? '100%' : fig.numericValue === 20 ? '67%' : '20%';
          return (
            <div
              key={fig.id}
              className="border border-black/12 bg-white/75 p-4 text-left shadow-xs sm:p-6"
            >
              <div className="flex items-baseline justify-between gap-3 sm:block">
                <p className="font-display text-4xl font-semibold text-[#12131A] sm:text-6xl">
                  <KineticCounter
                    target={fig.numericValue ?? 0}
                    durationMs={820}
                    isPaused={isPaused}
                    reducedMotion={reducedMotion}
                    triggerKey={sceneId}
                  />
                </p>
                <p className="text-sm font-semibold text-[#12131A] sm:hidden">{fig.label}</p>
              </div>
              <div className="mt-3 h-1.5 w-full bg-black/8 sm:mt-4">
                <div
                  className="animate-bar-grow h-full bg-[#E0432D]"
                  style={{ width: widthPct }}
                />
              </div>
              <p className="mt-4 hidden text-sm font-semibold text-[#12131A] sm:block">
                {fig.label}
              </p>
              <p className="mt-1.5 text-xs text-black/62 sm:mt-1">{fig.subtitle}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatCommunityScene({
  isPaused,
  reducedMotion,
  sceneId,
}: {
  content: FilmExperienceContent;
  isPaused: boolean;
  reducedMotion: boolean;
  sceneId: string;
}) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
      <p className="text-[11px] font-semibold tracking-[0.22em] text-[#FFD166] uppercase sm:text-xs">
        THE YEAR IN NUMBERS · 04
      </p>
      <p className="animate-wrapped-pop font-display mt-3 text-[clamp(5.2rem,24vw,12.5rem)] leading-none font-semibold tracking-[-0.04em] text-[#F8FAFF] sm:mt-4">
        <KineticCounter
          target={65}
          suffix="+"
          durationMs={880}
          isPaused={isPaused}
          reducedMotion={reducedMotion}
          triggerKey={sceneId}
        />
      </p>
      <h2 className="animate-kinetic-rise font-display mt-2 text-[clamp(1.6rem,5vw,3rem)] font-semibold text-[#F8FAFF]">
        Community Reach
      </h2>
      <p className="animate-kinetic-rise-delay mt-3 max-w-xl text-xs leading-relaxed text-white/85 sm:mt-4 sm:text-base">
        Learners, sessions, and community touchpoints shaped across 2026.
      </p>
    </div>
  );
}

function StatCertificatesScene({ content }: { content: FilmExperienceContent }) {
  return (
    <div className="mx-auto w-full max-w-4xl text-center">
      <p className="text-[11px] font-semibold tracking-[0.22em] text-[#A9C4FF] uppercase sm:text-xs">
        THE YEAR IN NUMBERS · 05
      </p>
      <h2 className="animate-kinetic-rise font-display mt-3 text-[clamp(1.8rem,6vw,3.9rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#F8FAFF] sm:mt-4">
        {content.numbersSummary.certificatesNote}
      </h2>

      <div className="animate-kinetic-rise-late mt-7 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-3 sm:gap-4">
        {content.programmes.map((p) => (
          <div key={p.slug} className="border border-white/15 bg-white/[0.04] p-4 text-left sm:p-5">
            <p className="text-[11px] text-[#A9C4FF] sm:text-xs">{p.monthLabel}</p>
            <p className="font-display mt-1 text-base font-semibold text-[#F8FAFF] sm:mt-1.5 sm:text-lg">
              {p.shortName}
            </p>
            <p className="mt-1.5 text-xs text-white/75 sm:mt-2">{p.certificateNote}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PeopleOpeningScene({
  people,
  elapsedSec,
  reducedMotion,
}: {
  people: FilmExperienceContent['people'];
  elapsedSec: number;
  reducedMotion: boolean;
}) {
  const showLineTwo = reducedMotion || elapsedSec >= 2.0;
  const showReveal = reducedMotion || elapsedSec >= 4.2;

  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
      <p className="animate-kinetic-rise font-display text-[clamp(1.45rem,4.8vw,3.1rem)] leading-[1.15] font-semibold tracking-[-0.02em] text-[#F8FAFF]/92">
        {people.openingLineOne}
      </p>

      <p
        className="font-display mt-3 text-[clamp(1.45rem,4.8vw,3.1rem)] leading-[1.15] font-semibold tracking-[-0.02em] text-[#A9C4FF] transition-all duration-700"
        style={{
          opacity: showLineTwo ? 1 : 0,
          transform: showLineTwo ? 'translate3d(0,0,0)' : 'translate3d(0,14px,0)',
        }}
      >
        {people.openingLineTwo}
      </p>

      <div
        className="mt-8 transition-all duration-700 sm:mt-11"
        style={{
          opacity: showReveal ? 1 : 0,
          transform: showReveal ? 'translate3d(0,0,0)' : 'translate3d(0,18px,0)',
        }}
      >
        <p className="text-[11px] font-semibold tracking-[0.22em] text-[#A9C4FF] uppercase sm:text-xs">
          CORE TEAM · 2026
        </p>
        <h2 className="font-display mt-2.5 text-[clamp(2rem,7.2vw,5rem)] leading-[0.96] font-semibold tracking-[-0.03em] text-[#F8FAFF] sm:mt-3">
          {people.openingRevealHeadline}
        </h2>
        <p className="mt-4 text-xs tracking-[0.16em] text-[#A9C4FF]/84 uppercase sm:mt-5 sm:text-base sm:tracking-[0.18em]">
          Martha · Temple · Trinity
        </p>
      </div>
    </div>
  );
}

function MemberRevealScene({
  content,
  memberId,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: {
  content: FilmExperienceContent;
  memberId?: string;
  isPaused: boolean;
  reducedMotion: boolean;
  onInspectMedia: (slot: MediaSlot) => void;
}) {
  const member =
    content.people.members.find((m) => m.id === memberId) ?? content.people.members[0];

  return (
    <div className="mx-auto grid w-full max-w-[1140px] grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-12">
      <div className="mx-auto w-full max-w-[230px] sm:max-w-[310px] lg:col-span-5 lg:max-w-none">
        <MediaSlotFrame
          slot={member.media}
          theme="dark"
          kenBurns
          isPaused={isPaused}
          reducedMotion={reducedMotion}
          onInspect={onInspectMedia}
        />
      </div>

      <div className="lg:col-span-7">
        <p
          className="text-[11px] font-semibold tracking-[0.16em] uppercase sm:text-xs sm:tracking-[0.18em]"
          style={{ color: member.accentColor }}
        >
          Core Team {member.index} · {member.roleLabel}
        </p>

        <h2 className="animate-kinetic-rise font-display mt-2 text-[clamp(2.2rem,7vw,4.6rem)] leading-none font-semibold tracking-[-0.03em] text-[#F8FAFF] sm:mt-3">
          {member.name}
        </h2>

        <p
          className="animate-kinetic-rise-delay font-display mt-2.5 text-base font-semibold tracking-[0.04em] uppercase sm:mt-4 sm:text-2xl"
          style={{ color: member.accentColor }}
        >
          {member.identityLine}
        </p>

        <p className="animate-kinetic-rise-delay mt-2.5 max-w-xl text-xs leading-relaxed text-white/80 sm:mt-4 sm:text-base">
          {member.narrative}
        </p>

        <div className="animate-kinetic-rise-late mt-4 grid grid-cols-1 gap-1.5 border-t border-white/14 pt-3.5 sm:mt-6 sm:grid-cols-2 sm:gap-2 sm:pt-5">
          {member.contributions.map((item) => (
            <p key={item} className="text-xs text-[#F8FAFF]/88 sm:text-sm">
              — {item}
            </p>
          ))}
        </div>

        {member.programmes && (
          <p className="mt-3.5 text-[11px] text-white/62 sm:mt-5 sm:text-xs">
            Programmes: {member.programmes.join(' · ')}
          </p>
        )}
      </div>
    </div>
  );
}

function PeopleCollectiveScene({
  people,
  onInspectMedia,
}: {
  people: FilmExperienceContent['people'];
  onInspectMedia: (slot: MediaSlot) => void;
}) {
  return (
    <div className="mx-auto w-full max-w-[1120px] text-center">
      <h2 className="animate-kinetic-rise font-display text-[clamp(1.55rem,5.4vw,3.6rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#F8FAFF]">
        {people.collectiveHeadline}
      </h2>

      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:mt-8 sm:gap-5">
        {people.members.map((m) => (
          <div key={m.id} className="border border-white/14 bg-white/[0.03] p-2.5 text-left sm:p-4">
            <MediaSlotFrame
              slot={m.media}
              theme="dark"
              compact
              onInspect={onInspectMedia}
            />
            <p className="font-display mt-1.5 text-sm font-semibold text-[#F8FAFF] sm:mt-2 sm:text-lg">
              {m.name}
            </p>
            <p
              className="mt-0.5 line-clamp-2 text-[10px] leading-snug sm:text-xs"
              style={{ color: m.accentColor }}
            >
              {m.roleLabel}
            </p>
          </div>
        ))}
      </div>

      <p className="animate-kinetic-rise-delay mx-auto mt-4 max-w-2xl text-xs leading-relaxed text-white/80 sm:mt-6 sm:text-sm">
        {people.collectiveBody}
      </p>

      <p className="animate-kinetic-rise-late mx-auto mt-2 max-w-xl font-display text-sm font-medium text-[#A9C4FF] sm:text-base">
        {people.collectiveClosingLine}
      </p>
    </div>
  );
}

function AwardRevealScene({
  content,
  awardId,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: {
  content: FilmExperienceContent;
  awardId?: string;
  isPaused: boolean;
  reducedMotion: boolean;
  onInspectMedia: (slot: MediaSlot) => void;
}) {
  const award =
    content.people.awards.find((a) => a.id === awardId) ?? content.people.awards[0];

  return (
    <div className="mx-auto grid w-full max-w-[1080px] grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-12">
      <div className="animate-award-unveil mx-auto w-full max-w-[235px] sm:max-w-[320px] lg:col-span-5 lg:max-w-none">
        <MediaSlotFrame
          slot={award.media}
          theme="dark"
          kenBurns
          isPaused={isPaused}
          reducedMotion={reducedMotion}
          onInspect={onInspectMedia}
        />
      </div>

      <div className="lg:col-span-7">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#E2B96F] uppercase sm:text-xs sm:tracking-[0.22em]">
          {award.subtitle} · Award {award.index}
        </p>

        <h2 className="animate-kinetic-rise font-display mt-2 text-[clamp(1.65rem,5.5vw,3.5rem)] leading-[1.06] font-semibold tracking-[-0.025em] text-[#E2B96F] sm:mt-3">
          {award.awardTitle}
        </h2>

        <p className="animate-kinetic-rise-delay font-display mt-3 text-[clamp(2.2rem,8vw,5rem)] leading-none font-semibold tracking-[-0.03em] text-[#F8FAFF] sm:mt-4">
          {award.recipient}
        </p>

        {award.recognitionNote && (
          <p className="animate-kinetic-rise-late mt-3 text-sm font-medium text-white/85 sm:mt-4 sm:text-base">
            {award.recognitionNote}
          </p>
        )}
      </div>
    </div>
  );
}

function BehindScenesScene({
  beyond,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: {
  beyond: FilmExperienceContent['beyond'];
  isPaused: boolean;
  reducedMotion: boolean;
  onInspectMedia: (slot: MediaSlot) => void;
}) {
  return (
    <div className="mx-auto w-full max-w-[1140px]">
      <p className="text-[11px] font-semibold tracking-[0.18em] text-[#9BB8FF] uppercase sm:text-xs">
        CHAPTER 06 · BEYOND WHAT PEOPLE SAW
      </p>
      <h2 className="animate-kinetic-rise font-display mt-2 max-w-3xl text-[clamp(1.5rem,4.8vw,3.1rem)] leading-[1.1] font-semibold tracking-[-0.025em] text-[#F8FAFF] sm:mt-3">
        {beyond.statementOne}
      </h2>

      <div className="animate-kinetic-rise-delay mt-4 flex flex-wrap gap-2">
        {beyond.workItems.map((item) => (
          <span
            key={item}
            className="border border-white/14 bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#A9C4FF] sm:px-3 sm:py-1.5 sm:text-xs"
          >
            {item}
          </span>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-6">
        {beyond.behindScenesMedia.map((slot) => (
          <MediaSlotFrame
            key={slot.id}
            slot={slot}
            theme="dark"
            kenBurns
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            onInspect={onInspectMedia}
          />
        ))}
      </div>
    </div>
  );
}

function TechTotsGenScene({
  beyond,
  onInspectMedia,
}: {
  beyond: FilmExperienceContent['beyond'];
  onInspectMedia: (slot: MediaSlot) => void;
}) {
  return (
    <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-5">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A9C4FF] uppercase sm:text-xs sm:tracking-[0.18em]">
          {beyond.productStatus}
        </p>
        <h2 className="animate-kinetic-rise font-display mt-2 text-[clamp(1.75rem,5.5vw,3.2rem)] leading-[1.05] font-semibold tracking-[-0.025em] text-[#F8FAFF] sm:mt-3">
          {beyond.statementTwo}
        </h2>
        <p className="animate-kinetic-rise-delay font-display mt-3 text-xl font-semibold text-[#2F6BFF] sm:text-2xl">
          {beyond.productTitle}
        </p>
        <p className="animate-kinetic-rise-delay mt-2 text-xs leading-relaxed text-white/80 sm:text-base">
          {beyond.productDescription}
        </p>

        <div className="animate-kinetic-rise-late mt-4 flex flex-col gap-1.5 border-t border-white/14 pt-3.5 sm:mt-6 sm:gap-2 sm:pt-4">
          {beyond.productHighlights.map((item) => (
            <p key={item} className="text-xs text-[#A9C4FF] sm:text-sm">
              — {item}
            </p>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7">
        <MediaSlotFrame
          slot={beyond.productScreenshot}
          theme="dark"
          onInspect={onInspectMedia}
        />
      </div>
    </div>
  );
}

function AchievementScene({
  recap,
}: {
  recap: FilmExperienceContent['honestRecap'];
}) {
  return (
    <div className="mx-auto max-w-4xl">
      <p className="text-[11px] font-semibold tracking-[0.18em] text-[#14532D] uppercase sm:text-xs sm:tracking-[0.2em]">
        CHAPTER 07 · {recap.achievementLabel}
      </p>
      <h2 className="animate-kinetic-rise font-display mt-4 text-[clamp(1.85rem,6.2vw,4.3rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#12131A] sm:mt-5">
        {recap.achievementStatement}
      </h2>
    </div>
  );
}

function ChallengeScene({
  recap,
  elapsedSec,
  reducedMotion,
}: {
  recap: FilmExperienceContent['honestRecap'];
  elapsedSec: number;
  reducedMotion: boolean;
}) {
  const showLesson = reducedMotion || elapsedSec >= 3.8;
  return (
    <div className="mx-auto w-full max-w-4xl">
      <p className="text-[11px] font-semibold tracking-[0.18em] text-[#9A3412] uppercase sm:text-xs sm:tracking-[0.2em]">
        CHAPTER 07 · {recap.challengeLabel}
      </p>
      <h2 className="animate-kinetic-rise font-display mt-3 text-[clamp(1.75rem,5.5vw,3.8rem)] leading-[1.08] font-semibold tracking-[-0.025em] text-[#12131A] sm:mt-4">
        {recap.challengeStatement}
      </h2>
      <p className="animate-kinetic-rise-delay mt-3 max-w-2xl text-xs leading-relaxed text-black/72 sm:mt-4 sm:text-base">
        {recap.challengeContext}
      </p>

      <div
        className="mt-6 border-t border-black/15 pt-4 transition-all duration-700 sm:mt-8 sm:pt-6"
        style={{
          opacity: showLesson ? 1 : 0,
          transform: showLesson ? 'translate3d(0,0,0)' : 'translate3d(0,14px,0)',
        }}
      >
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#12131A]/65 uppercase sm:text-xs sm:tracking-[0.18em]">
          {recap.lessonLabel}
        </p>
        <p className="font-display mt-1.5 text-lg font-semibold text-[#12131A] sm:mt-2 sm:text-2xl">
          {recap.lessonStatement}
        </p>
      </div>
    </div>
  );
}

function ExpansionScene({
  expansion,
  elapsedSec,
  reducedMotion,
}: {
  expansion: FilmExperienceContent['expansion'];
  elapsedSec: number;
  reducedMotion: boolean;
}) {
  const showDigital = reducedMotion || elapsedSec >= 4.0;
  const showKeyStatement = reducedMotion || elapsedSec >= 7.8;

  return (
    <div className="mx-auto w-full max-w-5xl">
      <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C9F26B] uppercase sm:text-xs">
        CHAPTER 08 · 2027: THE EXPANSION
      </p>
      <h2 className="animate-kinetic-rise font-display mt-2 text-[clamp(1.7rem,5.5vw,3.6rem)] leading-[1.06] font-semibold tracking-[-0.025em] text-[#F8FAFF] sm:mt-3">
        {expansion.ambitionHeadline}
      </h2>

      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:mt-8 sm:grid-cols-2 sm:gap-6">
        <div className="border border-white/14 bg-white/[0.03] p-4 sm:p-6">
          <h3 className="font-display text-base font-semibold tracking-[0.06em] text-[#C9F26B] uppercase sm:text-lg">
            {expansion.physical.title}
          </h3>
          <ul className="mt-3 flex flex-col gap-1.5 text-xs text-white/84 sm:mt-4 sm:gap-2 sm:text-sm">
            {expansion.physical.items.map((item) => (
              <li key={item}>— {item}</li>
            ))}
          </ul>
        </div>

        <div
          className="border border-white/14 bg-white/[0.03] p-4 transition-all duration-700 sm:p-6"
          style={{
            opacity: showDigital ? 1 : 0.25,
            transform: showDigital ? 'translate3d(0,0,0)' : 'translate3d(0,12px,0)',
          }}
        >
          <h3 className="font-display text-base font-semibold tracking-[0.06em] text-[#A9C4FF] uppercase sm:text-lg">
            {expansion.digital.title}
          </h3>
          <ul className="mt-3 flex flex-col gap-1.5 text-xs text-white/84 sm:mt-4 sm:gap-2 sm:text-sm">
            {expansion.digital.items.map((item) => (
              <li key={item}>— {item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div
        className="mt-6 flex flex-col gap-1 border-t border-white/14 pt-4 transition-all duration-700 sm:flex-row sm:items-center sm:justify-between"
        style={{
          opacity: showKeyStatement ? 1 : 0,
          transform: showKeyStatement ? 'translate3d(0,0,0)' : 'translate3d(0,12px,0)',
        }}
      >
        <p className="font-display text-xs font-medium tracking-[0.08em] text-[#A9C4FF] uppercase sm:text-sm">
          {expansion.closingOne}
        </p>
        <p className="font-display text-xs font-semibold tracking-[0.08em] text-[#C9F26B] uppercase sm:text-sm">
          {expansion.closingTwo}
        </p>
      </div>
    </div>
  );
}

function ClosingFinaleScene({
  content,
  elapsedSec,
  phase,
  reducedMotion,
  onReplayFilm,
  onOpenChapters,
}: {
  content: FilmExperienceContent;
  elapsedSec: number;
  phase: FilmPhase;
  reducedMotion: boolean;
  onReplayFilm: () => void;
  onOpenChapters: () => void;
}) {
  const morphTo2027 = reducedMotion || elapsedSec >= 3.2 || phase === 'ended';
  const showIdentity = reducedMotion || elapsedSec >= 6.4 || phase === 'ended';
  const showSeeYou = reducedMotion || elapsedSec >= 9.6 || phase === 'ended';

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
      <div className="mb-5 w-full max-w-[min(100%,680px)] sm:mb-8">
        <YearTileMatrix
          tileState={morphTo2027 ? TILES_2027_MORPH : TILES_2026_FULL}
          isAssembled
          variant="finale"
          palette={morphTo2027 ? FINALE_PALETTE_2027 : undefined}
          reducedMotion={reducedMotion}
        />
      </div>

      <p className="animate-kinetic-rise font-display text-base font-medium tracking-[0.08em] text-[#A9C4FF] uppercase sm:text-xl">
        {content.expansion.finaleLineOne}
      </p>

      <h2
        className="font-display mt-2 text-[clamp(1.7rem,5.5vw,3.6rem)] leading-[1.06] font-semibold tracking-[-0.025em] text-[#F8FAFF] transition-all duration-700 sm:mt-3"
        style={{
          opacity: morphTo2027 ? 1 : 0,
          transform: morphTo2027 ? 'translate3d(0,0,0)' : 'translate3d(0,16px,0)',
        }}
      >
        {content.expansion.finaleLineTwo}
      </h2>

      <div
        className="mt-6 flex flex-col items-center gap-1.5 transition-all duration-700 sm:mt-8"
        style={{
          opacity: showIdentity ? 1 : 0,
          transform: showIdentity ? 'translate3d(0,0,0)' : 'translate3d(0,12px,0)',
        }}
      >
        <p className="font-display text-sm font-semibold tracking-[0.28em] text-[#F8FAFF] uppercase sm:text-base">
          {content.brand.organisationName.toUpperCase()}
        </p>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C9F26B] uppercase sm:text-xs sm:tracking-[0.24em]">
          {content.brand.tagline}
        </p>
      </div>

      <p
        className="font-display mt-5 text-xl font-semibold tracking-[0.14em] text-[#2F6BFF] uppercase transition-all duration-700 sm:mt-6 sm:text-3xl"
        style={{
          opacity: showSeeYou ? 1 : 0,
          transform: showSeeYou ? 'translate3d(0,0,0)' : 'translate3d(0,12px,0)',
        }}
      >
        {content.expansion.finaleSignOff}
      </p>

      {phase === 'ended' && (
        <div className="animate-kinetic-rise mt-7 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:mt-8 sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
          <button
            type="button"
            onClick={onReplayFilm}
            className="flex min-h-[48px] items-center justify-center gap-2.5 bg-[#2F6BFF] px-7 text-xs font-semibold tracking-[0.14em] text-[#F8FAFF] uppercase transition-colors hover:bg-[#3F78FF]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            <span>Replay Film</span>
          </button>
          <button
            type="button"
            onClick={onOpenChapters}
            className="flex min-h-[48px] items-center justify-center gap-2.5 border border-white/20 bg-white/[0.04] px-6 text-xs font-medium tracking-[0.14em] text-[#A9C4FF] uppercase transition-colors hover:border-white/45 hover:text-[#F8FAFF]"
          >
            <Rows3 className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            <span>Explore Chapters</span>
          </button>
        </div>
      )}
    </div>
  );
}
