import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Cookie,
  CupSoda,
  Globe,
  GraduationCap,
  Heart,
  Laptop,
  Lightbulb,
  Play,
  RotateCcw,
  Rows3,
  School,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import type { FilmPhase } from '../../hooks/useFilmPlayer';
import type { TileHighlightRegion, TilePalette } from '../../types/wrapped';
import { YearTileMatrix } from '../YearTileMatrix';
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

/* =========================================================================
   CHAPTER 05 — THE PEOPLE WHO MAKE IT POSSIBLE (SPECIAL RECOGNITION)
   ========================================================================= */

export function AwardRevealScene({ content, scene, elapsedSec, isPaused, reducedMotion, onInspectMedia }: SceneProps) {
  const award = content.people.awards.find((a) => a.id === scene.refId) ?? content.people.awards[0];
  if (award.id === 'award-heart') {
    return (
      <MelRecognition
        content={content}
        award={award}
        scene={scene}
        elapsedSec={elapsedSec}
        isPaused={isPaused}
        reducedMotion={reducedMotion}
        onInspectMedia={onInspectMedia}
      />
    );
  }
  return (
    <RyanRecognition
      content={content}
      award={award}
      scene={scene}
      elapsedSec={elapsedSec}
      isPaused={isPaused}
      reducedMotion={reducedMotion}
      onInspectMedia={onInspectMedia}
    />
  );
}

type Award = SceneProps['content']['people']['awards'][number];

function RyanRecognition({
  award,
  scene,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: SceneProps & { award: Award }) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 5.6);
  const dur0 = Math.max(2.4, lineEnd(scene, 0, 5.6) - t0);
  const gold = '#E2B96F';
  const show = (at: number) => reducedMotion || elapsedSec >= at;
  const keywords = [
    { label: 'SUPPORT', icon: Heart, at: t0 + dur0 * 0.08 },
    { label: 'GUIDANCE', icon: Compass, at: t0 + dur0 * 0.34 },
    { label: 'KNOWLEDGE', icon: Lightbulb, at: t0 + dur0 * 0.6 },
    { label: 'GROWTH', icon: TrendingUp, at: t0 + dur0 * 0.82 },
  ];

  return (
    <div className="relative mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-10">
      <AmbientShapes accent={gold} isLight={false} elapsed={elapsedSec} />
      <Confetti active={show(t1 + 0.15)} colors={[gold, '#FFF3D6', '#A9C4FF', '#F8FAFF']} count={18} />

      <div className="relative z-10 order-2 lg:order-1 lg:col-span-7">
        <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
          <p className="text-[11px] font-semibold tracking-[0.22em] uppercase sm:text-xs" style={{ color: gold }}>
            SPECIAL RECOGNITION · MENTOR OF THE YEAR
          </p>
          <p className="font-display mt-2 max-w-xl text-[clamp(1rem,3.1vw,1.55rem)] leading-snug font-medium text-[#F8FAFF]/92">
            Behind growth are people willing to share what they know, challenge what we think we can do, and help us become better.
          </p>
        </Beat>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:grid-cols-4 sm:gap-2.5">
          {keywords.map((kw) => {
            const Icon = kw.icon;
            return (
              <Beat key={kw.label} at={kw.at} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
                <span
                  className="font-display flex items-center justify-center gap-1.5 border px-2 py-2 text-[11px] font-bold tracking-[0.08em] sm:flex-col sm:gap-1 sm:px-2 sm:py-3 sm:text-sm"
                  style={{
                    borderColor: `${gold}88`,
                    color: gold,
                    backgroundColor: 'rgba(226,185,111,0.08)',
                  }}
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  {kw.label}
                </span>
              </Beat>
            );
          })}
        </div>

        <Beat at={t1} elapsed={elapsedSec} reducedMotion={reducedMotion} from="slam" className="mt-4 sm:mt-5">
          <p className="font-display text-[11px] font-semibold tracking-[0.18em] text-white/70 uppercase sm:text-xs">
            Ryan has been that person.
          </p>
          <h2
            className="font-display mt-0.5 text-[clamp(2.8rem,10vw,5.6rem)] leading-[0.86] font-semibold tracking-[-0.04em]"
            style={{ color: '#F8FAFF' }}
          >
            RYAN
          </h2>
          <span
            className="font-display mt-2 inline-flex items-center gap-2 px-3 py-1.5 text-[clamp(0.85rem,2.6vw,1.2rem)] font-bold tracking-[0.06em] uppercase"
            style={{ backgroundColor: gold, color: '#17110A' }}
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            MENTOR OF THE YEAR
          </span>
        </Beat>
      </div>

      <div className="relative z-10 order-1 mx-auto w-full max-w-[230px] sm:max-w-[290px] lg:order-2 lg:col-span-5 lg:max-w-none">
        <div
          className="absolute -inset-5 rounded-full opacity-60 blur-2xl"
          style={{ background: `radial-gradient(circle, ${gold}55, transparent 70%)` }}
          aria-hidden="true"
        />
        <div
          className="animate-tt-spin-slow pointer-events-none absolute -inset-4 rounded-full border border-dashed"
          style={{ borderColor: `${gold}55` }}
          aria-hidden="true"
        />
        <PhotoCard
          slot={award.media}
          at={t1 + 0.05}
          elapsed={elapsedSec}
          reducedMotion={reducedMotion}
          isPaused={isPaused}
          theme="dark"
          from="scale"
          rotate={-2}
          parallax={0.8}
          aspectClass="aspect-square"
          className="relative"
          onInspect={onInspectMedia}
        />
        <Beat at={t1 + 0.3} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale" className="absolute -right-2 -bottom-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full sm:h-16 sm:w-16" style={{ backgroundColor: gold, color: '#17110A' }}>
            <Star className="h-6 w-6 fill-current sm:h-8 sm:w-8" aria-hidden="true" />
          </span>
        </Beat>
      </div>
    </div>
  );
}

function MelRecognition({
  award,
  scene,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: SceneProps & { award: Award }) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 6.2);
  const dur0 = Math.max(2.4, lineEnd(scene, 0, 6.2) - t0);
  const [popped, setPopped] = useState<Record<string, boolean>>({});
  const gold = '#E2B96F';
  const show = (at: number) => reducedMotion || elapsedSec >= at;

  const treats = [
    { id: 'jollof', label: 'THE JOLLOF CONNECTION', sub: 'Party jollof, always', icon: UtensilsCrossed, color: '#E0432D', tilt: -3, at: t0 + dur0 * 0.12 },
    { id: 'capri', label: 'CAPRI-SUN', sub: 'Refreshments on standby', icon: CupSoda, color: '#2F6BFF', tilt: 2, at: t0 + dur0 * 0.36 },
    { id: 'happy', label: 'HAPPY HOUR SPECIALIST', sub: 'Sweets & biscuits', icon: Cookie, color: '#FFD166', tilt: -2, at: t0 + dur0 * 0.6 },
    { id: 'puff', label: 'PUFF-PUFF PROVIDER', sub: 'Golden and warm', icon: Circle, color: '#F2A65A', tilt: 3, at: t0 + dur0 * 0.8 },
  ];

  return (
    <div className="relative mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-8">
      <AmbientShapes accent="#E0432D" isLight={false} elapsed={elapsedSec} />
      <Confetti active={show(t1 + 0.15)} colors={['#E2B96F', '#E0432D', '#FFD166', '#F8FAFF']} count={16} />

      <div className="relative z-10 lg:col-span-5">
        <div className="flex items-center gap-4 lg:flex-col lg:items-start">
          <div className="relative w-[112px] shrink-0 sm:w-[150px] lg:w-full lg:max-w-[280px]">
            <div
              className="absolute -inset-3 rounded-full opacity-55 blur-2xl"
              style={{ background: 'radial-gradient(circle, #E0432D55, transparent 70%)' }}
              aria-hidden="true"
            />
            <PhotoCard
              slot={award.media}
              at={t0 + 0.05}
              elapsed={elapsedSec}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              theme="dark"
              from="left"
              rotate={-2}
              parallax={0.7}
              aspectClass="aspect-square"
              className="relative"
              onInspect={onInspectMedia}
            />
            <Beat at={t0 + 0.5} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale" className="absolute -right-2 -bottom-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-full sm:h-12 sm:w-12" style={{ backgroundColor: '#E0432D', color: '#FFF5EA' }}>
                <Heart className="h-5 w-5 fill-current sm:h-6 sm:w-6" aria-hidden="true" />
              </span>
            </Beat>
          </div>

          <Beat at={t0 + 0.25} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase sm:text-xs" style={{ color: gold }}>
              SPECIAL RECOGNITION · WELFARE &amp; SUPPORT
            </p>
            <h2 className="font-display mt-0.5 text-[clamp(2.6rem,10vw,4.8rem)] leading-[0.86] font-semibold tracking-[-0.04em] text-[#F8FAFF]">
              MEL
            </h2>
            <p className="font-display text-[clamp(0.8rem,2.5vw,1.2rem)] font-bold tracking-[0.04em] uppercase" style={{ color: gold }}>
              THE HEART OF TECHTOTS
            </p>
          </Beat>
        </div>
      </div>

      <div className="relative z-10 lg:col-span-7">
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
          {treats.map((treat) => {
            const Icon = treat.icon;
            const isPopped = Boolean(popped[treat.id]);
            return (
              <Beat key={treat.id} at={treat.at} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
                <button
                  type="button"
                  onClick={() => setPopped((p) => ({ ...p, [treat.id]: !p[treat.id] }))}
                  className="flex w-full items-center gap-2 border px-2.5 py-2 text-left transition-transform duration-300 hover:-translate-y-0.5 sm:gap-3 sm:px-3.5 sm:py-3"
                  style={{
                    borderColor: `${treat.color}99`,
                    backgroundColor: `${treat.color}14`,
                    transform: `rotate(${isPopped ? 0 : treat.tilt}deg) scale(${isPopped ? 1.05 : 1})`,
                  }}
                  aria-pressed={isPopped}
                  aria-label={`${treat.label}: ${treat.sub}`}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10"
                    style={{ backgroundColor: `${treat.color}2e`, color: treat.color }}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="font-display block text-[10px] leading-tight font-bold tracking-[0.04em] sm:text-sm" style={{ color: treat.color }}>
                      {treat.label}
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-tight text-white/70 sm:text-xs">{treat.sub}</span>
                  </span>
                </button>
              </Beat>
            );
          })}
        </div>

        <Beat at={t1} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-3 sm:mt-4">
          <div className="border-l-2 bg-white/[0.05] px-3 py-2.5 sm:px-4 sm:py-3" style={{ borderColor: gold }}>
            <p className="font-display text-[clamp(0.95rem,2.9vw,1.35rem)] leading-snug font-semibold text-[#F8FAFF]">
              &ldquo;Some people keep the work moving. Others make sure the people doing the work are okay.{' '}
              <span style={{ color: gold }}>Mel does both.</span>&rdquo;
            </p>
            <p className="mt-1.5 text-[10px] font-semibold tracking-[0.16em] uppercase sm:text-xs" style={{ color: gold }}>
              Welfare &amp; Support · Always looking out for the team
            </p>
          </div>
        </Beat>
      </div>
    </div>
  );
}

/* =========================================================================
   CHAPTER 06 — BEYOND WHAT PEOPLE SAW
   ========================================================================= */

export function BehindScenesScene({ content, scene, elapsedSec, isPaused, reducedMotion, onInspectMedia }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 4.2);
  const beyond = content.beyond;

  return (
    <div className="relative mx-auto w-full max-w-[1160px]">
      <AmbientShapes accent="#9BB8FF" isLight={false} elapsed={elapsedSec} />
      <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up">
        <p className="relative z-10 text-[11px] font-semibold tracking-[0.2em] text-[#9BB8FF] uppercase sm:text-xs">
          CHAPTER 06 · BEYOND WHAT PEOPLE SAW
        </p>
        <h2 className="relative z-10 font-display mt-1 max-w-3xl text-[clamp(1.45rem,4.6vw,3rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F8FAFF]">
          {beyond.statementOne}
        </h2>
      </Beat>

      <div className="relative z-10 mt-4 grid grid-cols-1 gap-4 sm:mt-5 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
            <div className="border border-white/10 bg-white/[0.03] px-2.5 py-2">
              <p className="text-[10px] font-bold tracking-[0.14em] text-white/55 uppercase">What you saw</p>
              <p className="mt-1 text-xs text-white/85 sm:text-sm">The finished experience</p>
            </div>
            <div className="border border-[#9BB8FF]/40 bg-[#9BB8FF]/10 px-2.5 py-2">
              <p className="text-[10px] font-bold tracking-[0.14em] text-[#9BB8FF] uppercase">What it took</p>
              <p className="mt-1 text-xs text-white/90 sm:text-sm">The work behind it</p>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {beyond.workItems.map((item, idx) => (
              <Beat key={item} at={t1 + idx * 0.22} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
                <span className="inline-flex items-center gap-1.5 border border-white/14 bg-white/[0.05] px-2.5 py-1 text-[11px] text-[#A9C4FF] sm:px-3 sm:py-1.5 sm:text-xs">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {item}
                </span>
              </Beat>
            ))}
          </div>
          <Beat at={t1 + 0.9} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-3">
            <p className="font-display text-[clamp(0.95rem,2.8vw,1.3rem)] leading-tight font-semibold text-[#9BB8FF]">
              {beyond.statementTwo}
            </p>
          </Beat>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:col-span-7">
          {beyond.behindScenesMedia.map((slot, idx) => (
            <PhotoCard
              key={slot.id}
              slot={slot}
              at={t1 + 0.08 + idx * 0.24}
              elapsed={elapsedSec}
              reducedMotion={reducedMotion}
              isPaused={isPaused}
              theme="dark"
              from={idx === 0 ? 'right' : 'left'}
              rotate={idx === 0 ? 2 : -2}
              parallax={1.1}
              aspectClass="aspect-[4/5]"
              showCaption
              onInspect={onInspectMedia}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TechTotsGenScene({ content, scene, elapsedSec, isPaused, reducedMotion, onInspectMedia }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 4.4);
  const beyond = content.beyond;

  return (
    <div className="relative mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-9">
      <AmbientShapes accent="#2F6BFF" isLight={false} elapsed={elapsedSec} />
      <div className="relative z-10 lg:col-span-5">
        <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
          <span className="inline-flex items-center gap-2 border border-[#2F6BFF]/50 bg-[#2F6BFF]/15 px-2.5 py-1 text-[10px] font-bold tracking-[0.16em] text-[#A9C4FF] uppercase sm:text-xs">
            <span className="animate-tt-blink h-2 w-2 rounded-full bg-[#C9F26B]" aria-hidden="true" />
            LIVE · ONGOING
          </span>
          <h2 className="font-display mt-2 text-[clamp(2.2rem,8vw,4.4rem)] leading-[0.9] font-semibold tracking-[-0.04em] text-[#F8FAFF]">
            TECH<span className="text-[#2F6BFF]">TOTS</span>GEN
          </h2>
          <p className="font-display mt-1.5 text-[clamp(0.9rem,2.8vw,1.3rem)] font-semibold tracking-[0.04em] text-[#A9C4FF] uppercase">
            {beyond.productStatus}
          </p>
        </Beat>

        <Beat at={t1} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-3">
          <p className="max-w-md text-xs leading-relaxed text-white/80 sm:text-base">
            {beyond.productDescription}
          </p>
          <div className="mt-2.5 flex flex-col gap-1.5">
            {beyond.productHighlights.map((item, idx) => (
              <Beat key={item} at={t1 + 0.2 + idx * 0.25} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
                <p className="flex items-center gap-2 text-xs text-[#A9C4FF] sm:text-sm">
                  <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {item}
                </p>
              </Beat>
            ))}
          </div>
        </Beat>
      </div>

      <div className="relative z-10 lg:col-span-7">
        <div
          className="animate-tt-spin-slow pointer-events-none absolute -inset-8 rounded-full border border-dashed border-[#2F6BFF]/25"
          aria-hidden="true"
        />
        <div className="relative overflow-hidden border border-white/18 bg-[#07111C] shadow-2xl">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B5E]" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFD166]" aria-hidden="true" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#C9F26B]" aria-hidden="true" />
            <span className="ml-2 truncate text-[10px] text-white/50 sm:text-xs">techtotsgen.vercel.app</span>
          </div>
          <PhotoCard
            slot={beyond.productScreenshot}
            at={t0 + 0.2}
            elapsed={elapsedSec}
            reducedMotion={reducedMotion}
            isPaused={isPaused}
            theme="dark"
            from="right"
            rotate={0}
            parallax={0.4}
            aspectClass="aspect-video"
            onInspect={onInspectMedia}
          />
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   CHAPTER 07 — THE HONEST RECAP
   ========================================================================= */

export function AchievementScene({ content, scene, elapsedSec, isPaused, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 3.2);
  const recap = content.honestRecap;
  const green = '#14532D';

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <AmbientShapes accent={green} isLight elapsed={elapsedSec} />
      <div className="relative z-10 grid grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase sm:text-xs" style={{ color: green }}>
              CHAPTER 07 · THE HONEST RECAP
            </p>
            <p className="font-display mt-1.5 text-[clamp(1.1rem,3.4vw,1.7rem)] font-medium text-black/65">
              No year of growth comes without reflection.
            </p>
          </Beat>

          <Beat at={t1} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-2 sm:mt-3">
            <span
              className="font-display inline-block -rotate-2 px-2.5 py-1 text-[11px] font-bold tracking-[0.1em] uppercase sm:text-xs"
              style={{ backgroundColor: green, color: '#F3EFE7' }}
            >
              {recap.achievementLabel}
            </span>
            <h2 className="font-display mt-2 text-[clamp(1.8rem,5.6vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-[#12131A]">
              Growing our programmes.
              <br />
              <span style={{ color: green }}>More practical learning.</span>
            </h2>
          </Beat>
        </div>

        <div className="relative lg:col-span-5">
          <Beat at={t1 + 0.2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
            <div className="border border-black/12 bg-white/70 p-4 shadow-sm sm:p-5">
              <div className="flex items-end justify-between gap-2">
                {content.programmes.map((p, idx) => {
                  const heights = ['48%', '82%', '66%'];
                  return (
                    <div key={p.slug} className="flex flex-1 flex-col items-center gap-1.5">
                      <div className="flex h-28 w-full items-end justify-center sm:h-36">
                        <div
                          className="w-full rounded-t-sm transition-[height] duration-700 ease-out"
                          style={{
                            height: elapsedSec >= t1 + 0.25 + idx * 0.18 ? heights[idx] : '0%',
                            backgroundColor: p.colors.accent,
                          }}
                        />
                      </div>
                      <span className="text-[9px] font-semibold text-black/60 sm:text-[11px]">{p.shortName}</span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-black/70 sm:text-xs">
                <TrendingUp className="h-3.5 w-3.5" style={{ color: green }} aria-hidden="true" />
                Three programmes · Fifteen days · More practical learning
              </p>
            </div>
          </Beat>
        </div>
      </div>
    </div>
  );
}

export function ChallengeScene({ content, scene, elapsedSec, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const lessonAt = Math.max(3.1, scene.durationSec * 0.6);
  const recap = content.honestRecap;
  const orange = '#9A3412';

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <AmbientShapes accent={orange} isLight elapsed={elapsedSec} />
      <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
        <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
          <div className="border border-black/12 bg-white/70 p-4 sm:p-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase sm:text-xs" style={{ color: orange }}>
              {recap.challengeLabel}
            </p>
            <p className="font-display mt-2 text-[clamp(1.2rem,3.6vw,1.9rem)] leading-tight font-semibold text-[#12131A]">
              {recap.challengeStatement}
            </p>
            <p className="mt-2 text-[11px] leading-relaxed text-black/60 sm:text-sm">{recap.challengeContext}</p>
          </div>
        </Beat>

        <Beat at={lessonAt} elapsed={elapsedSec} reducedMotion={reducedMotion} from="right">
          <div className="border-2 p-4 shadow-md sm:p-5" style={{ borderColor: '#14532D', backgroundColor: '#14532D', color: '#F3EFE7' }}>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase sm:text-xs">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              {recap.lessonLabel}
            </p>
            <p className="font-display mt-2 text-[clamp(1.15rem,3.4vw,1.8rem)] leading-tight font-semibold">
              A vision is only the beginning. Progress needs consistency, commitment, and people who show up.
            </p>
          </div>
        </Beat>
      </div>
    </div>
  );
}

/* =========================================================================
   CHAPTER 08 — 2027: THE EXPANSION & FINAL FRAME
   ========================================================================= */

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

const FINALE_PALETTE_2027: TilePalette = {
  accent: '#C9F26B',
  mid: '#A9C4FF',
  light: '#F8FAFF',
  dim: '#12285F',
  ambient: '#0C1F5C',
  bg: '#050B1F',
  halo: '#C9F26B',
};

export function ExpansionScene({ content, scene, elapsedSec, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 3.6);
  const keyAt = Math.max(t1 + 0.5, scene.durationSec - 2.6);
  const expansion = content.expansion;
  const physicalIcons = [School, Users, Globe, Sparkles, Play];
  const digitalIcons = [Globe, BookOpen, Laptop, GraduationCap, Users];

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <AmbientShapes accent="#C9F26B" isLight={false} elapsed={elapsedSec} />
      <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up">
        <p className="relative z-10 text-[11px] font-semibold tracking-[0.22em] text-[#C9F26B] uppercase sm:text-xs">
          CHAPTER 08 · 2027: THE EXPANSION
        </p>
        <h2 className="relative z-10 font-display mt-1 text-[clamp(1.6rem,5.4vw,3.4rem)] leading-[0.98] font-semibold tracking-[-0.03em] text-[#F8FAFF]">
          MORE PROGRAMMES. <span className="text-[#C9F26B]">MORE REACH.</span> MORE IMPACT.
        </h2>
      </Beat>

      <div className="relative z-10 mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:grid-cols-2 sm:gap-4">
        <Beat at={t0 + 0.2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
          <div className="h-full border border-white/14 bg-white/[0.04] p-3.5 sm:p-4">
            <h3 className="font-display flex items-center gap-2 text-sm font-semibold tracking-[0.08em] text-[#C9F26B] uppercase sm:text-base">
              <School className="h-4 w-4" aria-hidden="true" />
              {expansion.physical.title}
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {expansion.physical.items.map((item, idx) => {
                const Icon = physicalIcons[idx % physicalIcons.length];
                return (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 border border-[#C9F26B]/35 bg-[#C9F26B]/10 px-2.5 py-1 text-[11px] text-white/90 sm:text-xs"
                  >
                    <Icon className="h-3 w-3 text-[#C9F26B]" aria-hidden="true" />
                    {item}
                  </span>
                );
              })}
            </div>
          </div>
        </Beat>

        <Beat at={t1} elapsed={elapsedSec} reducedMotion={reducedMotion} from="right">
          <div className="h-full border border-white/14 bg-white/[0.04] p-3.5 sm:p-4">
            <h3 className="font-display flex items-center gap-2 text-sm font-semibold tracking-[0.08em] text-[#A9C4FF] uppercase sm:text-base">
              <Globe className="h-4 w-4" aria-hidden="true" />
              {expansion.digital.title}
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {expansion.digital.items.map((item, idx) => {
                const Icon = digitalIcons[idx % digitalIcons.length];
                return (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 border border-[#A9C4FF]/35 bg-[#A9C4FF]/10 px-2.5 py-1 text-[11px] text-white/90 sm:text-xs"
                  >
                    <Icon className="h-3 w-3 text-[#A9C4FF]" aria-hidden="true" />
                    {item}
                  </span>
                );
              })}
            </div>
          </div>
        </Beat>
      </div>

      <Beat at={keyAt} elapsed={elapsedSec} reducedMotion={reducedMotion} from="slam" className="relative z-10 mt-4 sm:mt-5">
        <div className="flex flex-col gap-1 border-t border-white/14 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-xs font-medium tracking-[0.08em] text-[#A9C4FF] uppercase sm:text-sm">
            {expansion.closingOne}
          </p>
          <p className="font-display text-sm font-semibold tracking-[0.08em] text-[#C9F26B] uppercase sm:text-base">
            {expansion.closingTwo}
          </p>
        </div>
      </Beat>
    </div>
  );
}

export function ClosingFinaleScene({
  content,
  scene,
  elapsedSec,
  phase,
  reducedMotion,
  onReplayFilm,
  onOpenChapters,
}: SceneProps & {
  phase: FilmPhase;
  onReplayFilm: () => void;
  onOpenChapters: () => void;
}) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 5.4);
  const speechEnd = lineEnd(scene, 1, 10.3);
  const morphAt = t0 + 1.0;
  const signOffAt = Math.min(speechEnd + 0.2, scene.durationSec - 4.5);
  const morphTo2027 = reducedMotion || elapsedSec >= morphAt || phase === 'ended';
  const showSignOff = reducedMotion || elapsedSec >= signOffAt || phase === 'ended';

  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col items-center text-center">
      <AmbientShapes accent="#2F6BFF" isLight={false} elapsed={elapsedSec} />
      <Confetti active={showSignOff} colors={['#2F6BFF', '#C9F26B', '#FFD166', '#A9C4FF', '#F8FAFF']} count={24} />

      <div className="relative z-10 mb-3 w-full max-w-[min(100%,620px)] sm:mb-5">
        <YearTileMatrix
          tileState={morphTo2027 ? TILES_2027_MORPH : TILES_2026_FULL}
          isAssembled
          variant="finale"
          palette={morphTo2027 ? FINALE_PALETTE_2027 : undefined}
          reducedMotion={reducedMotion}
        />
      </div>

      <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="relative z-10">
        <p className="font-display text-[clamp(0.95rem,3vw,1.35rem)] font-medium tracking-[0.08em] text-[#A9C4FF] uppercase">
          {content.expansion.finaleLineOne}
        </p>
        <h2 className="font-display mt-1 text-[clamp(1.7rem,5.6vw,3.6rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-[#F8FAFF]">
          {content.expansion.finaleLineTwo}
        </h2>
      </Beat>

      <Beat at={t1} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale" className="relative z-10 mt-2 sm:mt-3">
        <p className="font-display text-[clamp(1rem,3.2vw,1.5rem)] font-semibold tracking-[0.02em] text-[#C9F26B]">
          Reaching further. Sparking curiosity wherever we go.
        </p>
      </Beat>

      <Beat at={signOffAt} elapsed={elapsedSec} reducedMotion={reducedMotion} from="slam" className="relative z-10 mt-3 sm:mt-5">
        <p className="font-display text-sm font-semibold tracking-[0.28em] text-[#F8FAFF] uppercase sm:text-base">
          {content.brand.organisationName.toUpperCase()} {content.brand.filmTitle.toUpperCase()}
        </p>
        <p className="font-display mt-1.5 text-[clamp(0.85rem,2.6vw,1.15rem)] font-semibold tracking-[0.14em] text-[#F8FAFF]/90 uppercase">
          {content.expansion.thankYouLine}
        </p>
        <p className="font-display mt-1 text-[clamp(1.8rem,6.4vw,3.8rem)] leading-[0.95] font-semibold tracking-[-0.02em] text-[#2F6BFF] uppercase">
          {content.expansion.finaleSignOff}
        </p>
        <p className="mt-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#C9F26B] uppercase sm:text-xs">
          {content.brand.tagline}
        </p>
      </Beat>

      {phase === 'ended' && (
        <div className="animate-kinetic-rise relative z-10 mt-5 flex w-full max-w-sm flex-col items-stretch justify-center gap-2.5 sm:mt-6 sm:max-w-none sm:flex-row sm:items-center sm:gap-4">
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
