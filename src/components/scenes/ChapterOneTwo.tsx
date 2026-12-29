import {
  CalendarDays,
  Car,
  Clapperboard,
  Code2,
  FlaskConical,
  Gamepad2,
  Hammer,
  MapPin,
  Play,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { KineticCounter } from '../KineticCounter';
import { YearTileMatrix } from '../YearTileMatrix';
import type { TileHighlightRegion } from '../../types/wrapped';
import {
  AmbientShapes,
  Beat,
  Confetti,
  FloatingWord,
  PhotoCard,
  lineEnd,
  lineStart,
} from './StagePrimitives';
import type { SceneProps } from './SceneProps';

const TILES_2026: TileHighlightRegion = {
  year: '2026',
  xStart: 0,
  xEnd: 1,
  mode: 'assemble',
  density: 1,
  activeDigits: [0, 1, 2, 3],
};

/* =========================================================================
   CHAPTER 01 — THE YEAR WE MADE
   ========================================================================= */

export function IdeaOpeningScene({ scene, elapsedSec, isPaused, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 3);
  const t2 = lineStart(scene, 2, 7);
  const l1Dur = Math.max(1.5, lineEnd(scene, 1, 7) - t1);
  const show = (at: number) => reducedMotion || elapsedSec >= at;
  const words = [
    { label: 'CURIOSITY', color: '#2F6BFF', at: t1 + l1Dur * 0.05, tilt: -3 },
    { label: 'CREATIVITY', color: '#C9F26B', at: t1 + l1Dur * 0.34, tilt: 2 },
    { label: 'IMPACT', color: '#FFD166', at: t1 + l1Dur * 0.62, tilt: -2 },
  ];

  return (
    <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center text-center">
      <AmbientShapes accent="#2F6BFF" isLight={false} elapsed={elapsedSec} />

      <FloatingWord className="absolute top-[6%] left-[2%] hidden text-[10px] font-semibold tracking-[0.32em] text-[#A9C4FF]/35 uppercase md:block">
        2026 · A YEAR IN MOTION
      </FloatingWord>
      <FloatingWord
        delay={1.2}
        className="absolute top-[10%] right-[2%] hidden text-[10px] font-semibold tracking-[0.32em] text-[#A9C4FF]/35 uppercase md:block"
      >
        TECHTOTS · WRAPPED
      </FloatingWord>

      <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="down">
        <p className="text-[11px] font-semibold tracking-[0.28em] text-[#A9C4FF] uppercase sm:text-xs">
          EVERY YEAR STARTS WITH A
        </p>
        <p className="animate-tt-slam font-display mt-2 text-[clamp(2.6rem,11vw,6.2rem)] leading-[0.9] font-semibold tracking-[-0.04em] text-[#F8FAFF]">
          <span className="tt-shimmer-text">POSSIBILITY.</span>
        </p>
      </Beat>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-5 sm:gap-3">
        {words.map((word) => (
          <Beat
            key={word.label}
            at={word.at}
            elapsed={elapsedSec}
            reducedMotion={reducedMotion}
            from="scale"
            style={{ transitionDelay: `${(word.at - t1) * 0.02}s` }}
          >
            <span
              className="font-display inline-block border px-3 py-1.5 text-[clamp(0.85rem,2.6vw,1.35rem)] font-bold tracking-[0.04em] sm:px-5 sm:py-2.5"
              style={{
                color: '#050B1F',
                backgroundColor: word.color,
                borderColor: word.color,
                transform: `rotate(${word.tilt}deg)`,
                boxShadow: `0 12px 34px ${word.color}44`,
              }}
            >
              {word.label}
            </span>
          </Beat>
        ))}
      </div>

      <Beat at={t2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-5 w-full sm:mt-7">
        <div className="relative mx-auto w-full max-w-[min(100%,540px)]">
          <Confetti active={show(t2 + 0.1)} colors={['#2F6BFF', '#C9F26B', '#FFD166', '#A9C4FF']} count={16} />
          <YearTileMatrix
            tileState={TILES_2026}
            isAssembled
            variant="compact"
            reducedMotion={reducedMotion}
          />
        </div>
        <p className="font-display mt-3 text-[clamp(1.7rem,6.5vw,3.6rem)] leading-[0.95] font-semibold tracking-[-0.03em] text-[#F8FAFF] sm:mt-4">
          TECHTOTS WRAPPED 2026
        </p>
        <p className="mt-2 flex items-center justify-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#A9C4FF] uppercase sm:text-xs">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          The Year We Made
        </p>
      </Beat>
    </div>
  );
}

export function SnapshotScene({ content, scene, elapsedSec, isPaused, reducedMotion, onInspectMedia }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 4);
  const l0Dur = Math.max(2, lineEnd(scene, 0, 4) - t0);
  const show = (at: number) => reducedMotion || elapsedSec >= at;
  const stats = [
    { value: content.numbersSummary.totalProgrammes, pad: 2, label: 'Programmes', note: 'April · August · December', at: t0 + l0Dur * 0.02, color: '#F8FAFF' },
    { value: content.numbersSummary.totalDays, pad: 0, label: 'Programme days', note: '4 + 7 + 4 in motion', at: t0 + l0Dur * 0.3, color: '#2F6BFF' },
    { value: content.numbersSummary.activeCoreTeam, pad: 2, label: 'Core team', note: 'Martha · Temple · Trinity', at: t0 + l0Dur * 0.56, color: '#C9F26B' },
  ];
  const photos = content.programmes.map((p) => p.media[0]).filter(Boolean);
  const marqueeWords = ['LEARNING', 'DISCOVERY', 'CREATIVITY', 'PLAY', 'EXPERIMENTATION', 'GROWTH'];

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <AmbientShapes accent="#2F6BFF" isLight={false} elapsed={elapsedSec} />
      <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#A9C4FF] uppercase sm:text-xs">
          2026 AT A GLANCE
        </p>
        <h2 className="font-display mt-2 text-[clamp(1.7rem,5.6vw,3.4rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-[#F8FAFF]">
          A year built piece by piece.
        </h2>
      </Beat>

      <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/14 pt-5 sm:mt-8 sm:gap-6 sm:pt-7">
        {stats.map((stat) => (
          <Beat key={stat.label} at={stat.at} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
            <p
              className="font-display text-[clamp(2.4rem,10vw,5rem)] leading-none font-semibold tracking-[-0.04em] tabular-nums"
              style={{ color: stat.color }}
            >
              {show(stat.at) ? (
                <KineticCounter
                  target={stat.value}
                  padLength={stat.pad}
                  durationMs={720}
                  isPaused={isPaused}
                  reducedMotion={reducedMotion}
                  triggerKey={scene.id}
                />
              ) : (
                0
              )}
            </p>
            <p className="mt-1.5 text-[11px] font-semibold text-[#A9C4FF] sm:mt-2.5 sm:text-base">{stat.label}</p>
            <p className="mt-0.5 hidden text-[11px] text-white/60 sm:block sm:text-xs">{stat.note}</p>
          </Beat>
        ))}
      </div>

      <Beat at={t1} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-5 sm:mt-8">
        <div className="relative flex overflow-hidden border-y border-white/10 py-2.5 sm:py-3">
          <div className="animate-tt-marquee flex shrink-0 items-center gap-5 whitespace-nowrap pr-5 text-[11px] font-semibold tracking-[0.2em] text-[#A9C4FF]/80 uppercase sm:gap-8 sm:text-sm">
            {[...marqueeWords, ...marqueeWords].map((word, idx) => (
              <span key={`${word}-${idx}`} className="inline-flex items-center gap-5 sm:gap-8">
                {word}
                <span className="h-1.5 w-1.5 rounded-full bg-[#2F6BFF]" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-4">
          {photos.map((slot, idx) => (
            <PhotoCard
              key={slot.id}
              slot={slot}
              at={t1 + 0.12 + idx * 0.16}
              elapsed={elapsedSec}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              theme="dark"
              rotate={idx === 0 ? -2.5 : idx === 1 ? 1.5 : 3}
              parallax={0.5}
              from={idx === 0 ? 'left' : idx === 2 ? 'right' : 'scale'}
              aspectClass="aspect-[4/3]"
              onInspect={onInspectMedia}
            />
          ))}
        </div>
      </Beat>
    </div>
  );
}

/* =========================================================================
   CHAPTER 02 — THREE PROGRAMMES. THREE STORIES.
   ========================================================================= */

export function ProgrammeScene({ content, scene, elapsedSec, isPaused, reducedMotion, onInspectMedia }: SceneProps) {
  const programme = content.programmes.find((p) => p.slug === scene.refId) ?? content.programmes[0];
  if (programme.slug === 'easter') {
    return (
      <EasterScene
        content={content}
        programme={programme}
        scene={scene}
        elapsedSec={elapsedSec}
        isPaused={isPaused}
        reducedMotion={reducedMotion}
        onInspectMedia={onInspectMedia}
      />
    );
  }
  if (programme.slug === 'techverse') {
    return (
      <TechVerseScene
        content={content}
        programme={programme}
        scene={scene}
        elapsedSec={elapsedSec}
        isPaused={isPaused}
        reducedMotion={reducedMotion}
        onInspectMedia={onInspectMedia}
      />
    );
  }
  return (
    <FrostforgeScene
      content={content}
      programme={programme}
      scene={scene}
      elapsedSec={elapsedSec}
      isPaused={isPaused}
      reducedMotion={reducedMotion}
      onInspectMedia={onInspectMedia}
    />
  );
}

/**
 * Easter Takeover contributor acknowledgement — a clean typographic reveal
 * (no photograph available, so no generated face is used). Visual-only:
 * the music stays up while the name animates in.
 */
export function ContributorAckScene({ scene, elapsedSec, reducedMotion }: SceneProps) {
  const accent = scene.accentColor;
  const ink = '#1A131C';
  const letters = 'DARELL'.split('');
  const nameAt = 0.35;
  const labelAt = 1.05;
  const lineAt = 1.85;

  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center px-2 text-center">
      <AmbientShapes accent={accent} isLight elapsed={elapsedSec} />

      <Beat at={0.2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="relative z-10">
        <p className="text-[11px] font-semibold tracking-[0.28em] uppercase sm:text-xs" style={{ color: accent }}>
          Special Mention · Easter Takeover
        </p>
      </Beat>

      <h2
        className="font-display relative z-10 mt-1 flex text-[clamp(3rem,13vw,7rem)] leading-[0.9] font-semibold tracking-[-0.04em]"
        style={{ color: ink }}
        aria-label="Darell"
      >
        {letters.map((letter, idx) => {
          const shown = reducedMotion || elapsedSec >= nameAt + idx * 0.07;
          return (
            <span
              key={`${letter}-${idx}`}
              className="inline-block transition-all duration-500 ease-out"
              style={{
                opacity: shown ? 1 : 0,
                transform: shown ? 'translateY(0) rotate(0deg)' : 'translateY(34px) rotate(-6deg)',
              }}
            >
              {letter}
            </span>
          );
        })}
      </h2>

      <Beat at={labelAt} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale" className="relative z-10 mt-2">
        <span
          className="font-display inline-block -rotate-1 px-3 py-1.5 text-[clamp(0.8rem,2.6vw,1.1rem)] font-bold tracking-[0.12em] uppercase shadow-sm sm:px-4"
          style={{ backgroundColor: accent, color: '#FFF9F2' }}
        >
          Easter Takeover Contributor
        </span>
      </Beat>

      <Beat at={lineAt} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="relative z-10 mt-4 sm:mt-5">
        <p className="font-display max-w-xl text-[clamp(1rem,3.2vw,1.6rem)] leading-snug font-medium" style={{ color: ink }}>
          &ldquo;Every contribution has a place in the story of 2026.&rdquo;
        </p>
      </Beat>
    </div>
  );
}

type Programme = SceneProps['content']['programmes'][number];

function EasterScene({
  programme,
  scene,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: SceneProps & { programme: Programme }) {
  const c = programme.colors;
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 5);
  const t2 = lineStart(scene, 2, 9);
  const l0Dur = Math.max(2, lineEnd(scene, 0, 5) - t0);
  const show = (at: number) => reducedMotion || elapsedSec >= at;
  const highlights = programme.highlights;
  const icons = [Video, Code2, Gamepad2];

  return (
    <div className="relative mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-10">
      <AmbientShapes accent={c.accent} isLight elapsed={elapsedSec} />

      <div className="relative z-10 lg:col-span-6">
        <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase sm:text-xs" style={{ color: c.accent }}>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" /> APRIL 2026
            </span>
            <span aria-hidden="true">·</span>
            <span>4 DAYS · ONSITE</span>
          </div>
          <h2
            className="font-display mt-1 text-[clamp(2.2rem,8vw,4.6rem)] leading-[0.92] font-semibold tracking-[-0.035em]"
            style={{ color: c.ink }}
          >
            EASTER
            <br />
            <span style={{ color: c.accent }}>TAKEOVER</span>
          </h2>
        </Beat>

        <Beat at={t0 + l0Dur * 0.5} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale" className="mt-3">
          <span
            className="inline-flex items-baseline gap-2 border-2 px-3 py-1.5"
            style={{ borderColor: c.accent, color: c.ink, backgroundColor: 'rgba(255,255,255,0.55)' }}
          >
            <span className="font-display text-3xl leading-none font-bold tabular-nums sm:text-4xl" style={{ color: c.accent }}>
              {show(t0 + l0Dur * 0.5) ? (
                <KineticCounter target={20} durationMs={700} isPaused={isPaused} reducedMotion={reducedMotion} triggerKey={scene.id} />
              ) : (
                0
              )}
            </span>
            <span className="text-[11px] font-semibold tracking-[0.14em] uppercase sm:text-xs">participants</span>
          </span>
        </Beat>

        <div className="mt-4 flex flex-wrap gap-2 sm:mt-5">
          {highlights.map((item, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <Beat key={item} at={t1 + idx * 0.42} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
                <span
                  className="inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-[11px] font-semibold sm:px-3 sm:py-2 sm:text-sm"
                  style={{ borderColor: c.border, color: c.ink, backgroundColor: 'rgba(255,255,255,0.62)' }}
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: c.accent }} aria-hidden="true" />
                  {item}
                </span>
              </Beat>
            );
          })}
        </div>

        <Beat at={t2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale" className="mt-4 sm:mt-5">
          <p
            className="font-display inline-block -rotate-2 px-3 py-2 text-[clamp(1rem,3.2vw,1.55rem)] font-bold tracking-[0.02em] uppercase shadow-lg sm:px-4"
            style={{ backgroundColor: c.accent, color: '#FFF9F2' }}
          >
            LEARNING, BUT MAKE IT FUN.
          </p>
        </Beat>
      </div>

      <div className="relative z-10 mx-auto h-[230px] w-full max-w-[480px] sm:h-[320px] lg:col-span-6 lg:h-[390px] lg:max-w-none">
        {programme.media[0] && (
          <PhotoCard
            slot={programme.media[0]}
            at={t0 + 0.15}
            elapsed={elapsedSec}
            reducedMotion={reducedMotion}
            isPaused={isPaused}
            theme="light"
            from="right"
            rotate={-2}
            parallax={0.8}
            aspectClass="aspect-[4/3]"
            className="absolute top-0 left-0 w-[78%]"
            showCaption
            onInspect={onInspectMedia}
          />
        )}
        {programme.media[1] && (
          <PhotoCard
            slot={programme.media[1]}
            at={t1 + 0.1}
            elapsed={elapsedSec}
            reducedMotion={reducedMotion}
            isPaused={isPaused}
            theme="light"
            from="up"
            rotate={4}
            parallax={1.2}
            aspectClass="aspect-[4/5]"
            className="absolute right-0 bottom-0 w-[42%]"
            onInspect={onInspectMedia}
          />
        )}
        {programme.media[2] && (
          <PhotoCard
            slot={programme.media[2]}
            at={t2 + 0.05}
            elapsed={elapsedSec}
            reducedMotion={reducedMotion}
            isPaused={isPaused}
            theme="light"
            from="scale"
            rotate={-5}
            parallax={1.5}
            aspectClass="aspect-[4/5]"
            className="absolute bottom-[6%] left-[8%] hidden w-[32%] sm:block"
            onInspect={onInspectMedia}
          />
        )}
        <FloatingWord
          delay={0.4}
          className="absolute top-[6%] right-[6%] hidden text-[10px] font-bold tracking-[0.24em] uppercase sm:block"
          style={{ color: c.accent }}
        >
          PLAY · CREATE · EXPLORE
        </FloatingWord>
      </div>
    </div>
  );
}

function TechVerseScene({
  programme,
  scene,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: SceneProps & { programme: Programme }) {
  const c = programme.colors;
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 4);
  const t2 = lineStart(scene, 2, 7.5);
  const show = (at: number) => reducedMotion || elapsedSec >= at;
  const stem = [
    { label: 'Volcano projects', icon: FlaskConical },
    { label: 'Balloon-powered cars', icon: Car },
    { label: 'DIY activities', icon: Hammer },
  ];

  return (
    <div className="relative mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-10">
      <AmbientShapes accent={c.accent} isLight={false} elapsed={elapsedSec} />

      <div className="relative z-10 order-2 lg:order-1 lg:col-span-6">
        <div className="relative mx-auto w-full max-w-[430px]">
          <div
            className="animate-tt-spin-slow pointer-events-none absolute -inset-4 rounded-full border border-dashed"
            style={{ borderColor: `${c.accent}44` }}
            aria-hidden="true"
          />
          {programme.media[0] && (
            <PhotoCard
              slot={programme.media[0]}
              at={t0 + 0.1}
              elapsed={elapsedSec}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              theme="dark"
              from="left"
              rotate={-1.5}
              parallax={0.9}
              aspectClass="aspect-[4/3]"
              showCaption
              onInspect={onInspectMedia}
            />
          )}
          <Beat
            at={t0 + 0.7}
            elapsed={elapsedSec}
            reducedMotion={reducedMotion}
            from="scale"
            className="absolute -right-1 -bottom-4 sm:-right-4"
          >
            <div
              className="tt-glow flex items-baseline gap-1.5 border-2 px-3 py-2 sm:px-4"
              style={{ borderColor: c.accent, backgroundColor: '#0D261F' }}
            >
              <span className="font-display text-3xl leading-none font-bold tabular-nums sm:text-5xl" style={{ color: c.accent }}>
                {show(t0 + 0.7) ? (
                  <KineticCounter target={30} durationMs={700} isPaused={isPaused} reducedMotion={reducedMotion} triggerKey={scene.id} />
                ) : (
                  0
                )}
              </span>
              <span className="text-[10px] font-semibold tracking-[0.12em] text-white/80 uppercase sm:text-xs">
                participants
                <br />
                7 days
              </span>
            </div>
          </Beat>
        </div>
      </div>

      <div className="relative z-10 order-1 lg:order-2 lg:col-span-6">
        <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="right">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase sm:text-xs" style={{ color: c.accent }}>
            AUGUST 2026 · 7 DAYS
          </p>
          <h2
            className="font-display mt-1 text-[clamp(2.2rem,8vw,4.8rem)] leading-[0.9] font-semibold tracking-[-0.035em]"
            style={{ color: c.ink }}
          >
            TECH<span style={{ color: c.accent }}>VERSE</span> 2.0
          </h2>
          <p className="font-display mt-2 text-[clamp(0.95rem,3vw,1.5rem)] font-semibold tracking-[0.05em] uppercase" style={{ color: c.accent }}>
            BEYOND THE SCREENS.
          </p>
        </Beat>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:mt-5 sm:grid-cols-3 sm:gap-2.5">
          {stem.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Beat key={item.label} at={t1 + idx * 0.4} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
                <div
                  className="flex items-center gap-2.5 border px-3 py-2.5 sm:flex-col sm:items-start sm:gap-2 sm:py-3"
                  style={{ borderColor: c.border, backgroundColor: 'rgba(255,255,255,0.05)' }}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${c.accent}22`, color: c.accent }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-white/90 sm:text-sm">{item.label}</span>
                </div>
              </Beat>
            );
          })}
        </div>

        <Beat at={t2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-4 sm:mt-5">
          <p className="font-display text-[clamp(1.05rem,3.4vw,1.7rem)] leading-tight font-semibold tracking-[-0.01em] uppercase" style={{ color: c.accent }}>
            GIVE CURIOSITY ROOM TO EXPERIMENT.
          </p>
        </Beat>
      </div>
    </div>
  );
}

function FrostforgeScene({
  programme,
  scene,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: SceneProps & { programme: Programme }) {
  const c = programme.colors;
  const t0 = lineStart(scene, 0, 0);
  const t2 = lineStart(scene, 2, 7);
  const t4 = lineStart(scene, 4, 14);
  const show = (at: number) => reducedMotion || elapsedSec >= at;
  const tools = programme.tools ?? [];
  const toolMarquee = [...tools, ...tools];

  return (
    <div className="relative mx-auto w-full max-w-[1240px]">
      <AmbientShapes accent={c.accent} isLight elapsed={elapsedSec} />

      <div className="relative z-10 grid grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold tracking-[0.14em] uppercase sm:text-xs" style={{ color: c.accent }}>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> DEC 16–19
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Play className="h-3 w-3" aria-hidden="true" /> GOOGLE MEET
              </span>
              <span aria-hidden="true">·</span>
              <span>4 DAYS</span>
            </div>
            <h2
              className="font-display mt-1 text-[clamp(1.9rem,6.4vw,4rem)] leading-[0.94] font-semibold tracking-[-0.035em]"
              style={{ color: c.ink }}
            >
              FROSTFORGE
              <br />
              <span style={{ color: c.accent }}>HOLIDAY BOOTCAMP 2.0</span>
            </h2>
          </Beat>

          <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-3">
            <Beat at={t0 + 1.2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
              <span
                className="inline-flex items-baseline gap-2 border-2 px-3 py-1.5"
                style={{ borderColor: c.accent, backgroundColor: 'rgba(255,255,255,0.7)' }}
              >
                <span className="font-display text-3xl leading-none font-bold tabular-nums sm:text-4xl" style={{ color: c.accent }}>
                  {show(t0 + 1.2) ? (
                    <KineticCounter target={6} durationMs={650} isPaused={isPaused} reducedMotion={reducedMotion} triggerKey={scene.id} />
                  ) : (
                    0
                  )}
                </span>
                <span className="text-[11px] font-semibold tracking-[0.12em] uppercase" style={{ color: c.ink }}>
                  participants
                </span>
              </span>
            </Beat>
            <Beat at={t0 + 1.5} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
              <span
                className="inline-flex items-center gap-1.5 border px-3 py-2 text-[11px] font-semibold uppercase sm:text-xs"
                style={{ borderColor: c.border, color: c.ink, backgroundColor: 'rgba(255,255,255,0.55)' }}
              >
                <Users className="h-3.5 w-3.5" style={{ color: c.accent }} aria-hidden="true" />
                FREE · CERTIFICATES AWARDED
              </span>
            </Beat>
          </div>

          <Beat at={t2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-4 sm:mt-5">
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase" style={{ color: c.accent }}>
              TOOLS THEY EXPLORED
            </p>
            <div className="mt-2 flex overflow-hidden border-y py-2" style={{ borderColor: c.border }}>
              <div className="animate-tt-marquee-fast flex shrink-0 items-center gap-3 pr-3 whitespace-nowrap sm:gap-4 sm:pr-4">
                {toolMarquee.map((tool, idx) => (
                  <span
                    key={`${tool}-${idx}`}
                    className="font-display inline-block border px-2.5 py-1 text-xs font-semibold sm:px-3 sm:py-1.5 sm:text-sm"
                    style={{ borderColor: c.border, color: c.ink, backgroundColor: 'rgba(255,255,255,0.65)' }}
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </Beat>

          <Beat at={t4} elapsed={elapsedSec} reducedMotion={reducedMotion} from="slam" className="mt-4 sm:mt-5">
            <p
              className="font-display inline-block rotate-[-1.5deg] px-3 py-2 text-[clamp(1.05rem,3.4vw,1.75rem)] leading-none font-bold tracking-[0.01em] uppercase shadow-xl sm:px-4"
              style={{ backgroundColor: c.accent, color: '#F4F8FF' }}
            >
              DON&apos;T JUST USE TECH. CREATE WITH IT.
            </p>
          </Beat>
        </div>

        <div className="relative z-10 mx-auto h-[210px] w-full max-w-[460px] sm:h-[280px] lg:col-span-5 lg:h-[340px]">
          {programme.media[0] && (
            <PhotoCard
              slot={programme.media[0]}
              at={t0 + 0.2}
              elapsed={elapsedSec}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              theme="light"
              from="right"
              rotate={2}
              parallax={0.8}
              aspectClass="aspect-[4/3]"
              className="absolute top-0 right-0 w-[76%]"
              showCaption
              onInspect={onInspectMedia}
            />
          )}
          {programme.media[1] && (
            <PhotoCard
              slot={programme.media[1]}
              at={t2 + 0.1}
              elapsed={elapsedSec}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              theme="light"
              from="left"
              rotate={-4}
              parallax={1.3}
              aspectClass="aspect-[4/5]"
              className="absolute bottom-0 left-0 w-[40%]"
              onInspect={onInspectMedia}
            />
          )}
          {programme.media[2] && (
            <PhotoCard
              slot={programme.media[2]}
              at={t2 + 0.5}
              elapsed={elapsedSec}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              theme="light"
              from="scale"
              rotate={5}
              parallax={1.6}
              aspectClass="aspect-[4/5]"
              className="absolute right-[4%] bottom-[4%] hidden w-[32%] sm:block"
              onInspect={onInspectMedia}
            />
          )}
          <FloatingWord
            delay={0.3}
            className="absolute top-[8%] left-[4%] hidden text-[10px] font-bold tracking-[0.22em] uppercase sm:block"
            style={{ color: c.accent }}
          >
            BUILD WITH AI
          </FloatingWord>
          <Confetti active={show(t4)} colors={[c.accent, '#A9C4FF', '#F8FAFF']} count={10} />
        </div>
      </div>
    </div>
  );
}
