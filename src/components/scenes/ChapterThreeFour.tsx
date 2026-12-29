import { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Layers,
  Megaphone,
  Palette,
  PenTool,
  Presentation,
  Rocket,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { KineticCounter } from '../KineticCounter';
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
   CHAPTER 03 — THE YEAR IN NUMBERS
   ========================================================================= */

export function StatSingleScene({ scene, elapsedSec, isPaused, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const dur = Math.max(2, lineEnd(scene, 0, 2.5) - t0);
  const months = [
    { label: 'APRIL', color: '#E0432D', at: t0 + dur * 0.14 },
    { label: 'AUGUST', color: '#C9F26B', at: t0 + dur * 0.4 },
    { label: 'DECEMBER', color: '#2F6BFF', at: t0 + dur * 0.66 },
  ];

  return (
    <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
      <AmbientShapes accent="#FFD166" isLight={false} elapsed={elapsedSec} />
      <p className="relative z-10 text-[11px] font-semibold tracking-[0.24em] text-[#FFD166] uppercase sm:text-xs">
        THE YEAR IN NUMBERS · 01
      </p>
      <div className="relative z-10 mt-2 flex items-center justify-center sm:mt-3">
        <span
          className="animate-tt-spin-slow pointer-events-none absolute h-[130%] w-[130%] rounded-full border border-dashed border-[#FFD166]/30"
          aria-hidden="true"
        />
        <p className="font-display text-[clamp(5rem,22vw,12rem)] leading-none font-semibold tracking-[-0.05em] text-[#F8FAFF]">
          <KineticCounter
            target={3}
            padLength={2}
            durationMs={700}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            triggerKey={scene.id}
          />
        </p>
      </div>
      <h2 className="relative z-10 font-display mt-1 text-[clamp(1.3rem,4.4vw,2.6rem)] font-semibold tracking-[-0.02em] text-[#F8FAFF]">
        MAJOR PROGRAMMES
      </h2>
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-center gap-2 sm:mt-4 sm:gap-3">
        {months.map((month) => (
          <Beat key={month.label} at={month.at} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
            <span
              className="font-display inline-block px-3 py-1.5 text-xs font-bold tracking-[0.08em] sm:px-4 sm:py-2 sm:text-base"
              style={{ backgroundColor: month.color, color: '#050B1F' }}
            >
              {month.label}
            </span>
          </Beat>
        ))}
      </div>
    </div>
  );
}

export function StatDaysScene({ scene, elapsedSec, isPaused, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const dur = Math.max(2, lineEnd(scene, 0, 2.4) - t0);
  const days = [
    { value: 4, label: 'Easter Takeover', color: '#E0432D', at: t0 + dur * 0.28 },
    { value: 7, label: 'TechVerse 2.0', color: '#C9F26B', at: t0 + dur * 0.5 },
    { value: 4, label: 'Frostforge 2.0', color: '#6EA3FF', at: t0 + dur * 0.72 },
  ];

  return (
    <div className="relative mx-auto w-full max-w-4xl text-center">
      <AmbientShapes accent="#FFD166" isLight={false} elapsed={elapsedSec} />
      <p className="relative z-10 text-[11px] font-semibold tracking-[0.24em] text-[#FFD166] uppercase sm:text-xs">
        THE YEAR IN NUMBERS · 02
      </p>
      <p className="relative z-10 font-display mt-1 text-[clamp(4.5rem,20vw,11rem)] leading-none font-semibold tracking-[-0.05em] text-[#F8FAFF]">
        <KineticCounter
          target={15}
          durationMs={760}
          isPaused={isPaused}
          reducedMotion={reducedMotion}
          triggerKey={scene.id}
        />
      </p>
      <h2 className="relative z-10 font-display text-[clamp(1.3rem,4.4vw,2.6rem)] font-semibold tracking-[-0.02em] text-[#F8FAFF]">
        PROGRAMME DAYS
      </h2>
      <div className="relative z-10 mx-auto mt-4 grid max-w-2xl grid-cols-3 gap-2 sm:mt-6 sm:gap-4">
        {days.map((day) => (
          <Beat key={day.label} at={day.at} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
            <div className="border border-white/14 bg-white/[0.04] px-2 py-3 sm:px-4 sm:py-4">
              <p className="font-display text-2xl font-bold tabular-nums sm:text-4xl" style={{ color: day.color }}>
                +{day.value}
              </p>
              <p className="mt-1 text-[10px] leading-tight text-white/80 sm:text-xs">{day.label}</p>
            </div>
          </Beat>
        ))}
      </div>
    </div>
  );
}

export function StatSplitScene({ content, scene, elapsedSec, isPaused, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 3.4);
  const dur = Math.max(2.4, lineEnd(scene, 1, 8) - t1);
  const [popped, setPopped] = useState<Record<string, boolean>>({});
  const figures = content.numbersSummary.figures.filter((f) => f.programmeSlug);
  const colors = ['#E0432D', '#0E7A5F', '#1D5BFF'];
  const notes: Record<string, string> = {
    easter: 'April · 4 days onsite',
    techverse: 'August · 7 days STEM',
    frostforge: 'Dec 16–19 · online',
  };
  const widths = [67, 100, 20];

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <AmbientShapes accent="#E0432D" isLight elapsed={elapsedSec} />
      <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
        <p className="relative z-10 text-[11px] font-semibold tracking-[0.24em] text-[#E0432D] uppercase sm:text-xs">
          THE YEAR IN NUMBERS · 03
        </p>
        <h2 className="relative z-10 font-display mt-1 text-[clamp(1.5rem,4.8vw,3rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-[#12131A]">
          Programme participation.
        </h2>
        <p className="relative z-10 mt-1 text-[11px] text-black/55 sm:text-xs">Tap a card to pop the detail.</p>
      </Beat>

      <div className="relative z-10 mt-4 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
        {figures.map((fig, idx) => {
          const at = t1 + dur * (0.02 + idx * 0.33);
          const shown = reducedMotion || elapsedSec >= at;
          const isPopped = Boolean(popped[fig.id]);
          return (
            <Beat key={fig.id} at={at} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up">
              <button
                type="button"
                onClick={() => setPopped((p) => ({ ...p, [fig.id]: !p[fig.id] }))}
                className="block w-full border bg-white/80 p-3.5 text-left shadow-md transition-transform duration-300 hover:-translate-y-1 sm:p-5"
                style={{
                  borderColor: isPopped ? colors[idx] : 'rgba(0,0,0,0.12)',
                  transform: isPopped ? 'scale(1.04) rotate(-1.5deg)' : undefined,
                }}
                aria-pressed={isPopped}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-4xl leading-none font-bold tabular-nums sm:text-6xl" style={{ color: colors[idx] }}>
                    {shown ? (
                      <KineticCounter
                        target={fig.numericValue ?? 0}
                        durationMs={760}
                        isPaused={isPaused}
                        reducedMotion={reducedMotion}
                        triggerKey={scene.id}
                      />
                    ) : (
                      0
                    )}
                  </p>
                  <p className="text-[11px] font-bold tracking-[0.1em] text-[#12131A] uppercase sm:text-xs">
                    {fig.programmeSlug === 'frostforge' ? 'Frostforge 2.0' : fig.label}
                  </p>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden bg-black/10">
                  <div
                    className="h-full transition-[width] duration-1000 ease-out"
                    style={{
                      width: shown ? `${widths[idx]}%` : '0%',
                      backgroundColor: colors[idx],
                    }}
                  />
                </div>
                <p className="mt-2.5 text-[11px] text-black/60 sm:text-xs">
                  {isPopped ? notes[fig.programmeSlug ?? ''] ?? fig.subtitle : fig.subtitle}
                </p>
              </button>
            </Beat>
          );
        })}
      </div>
    </div>
  );
}

export function StatCommunityScene({ scene, elapsedSec, isPaused, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const dots = Array.from({ length: 14 });

  return (
    <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
      <AmbientShapes accent="#FFD166" isLight={false} elapsed={elapsedSec} />
      <p className="relative z-10 text-[11px] font-semibold tracking-[0.24em] text-[#FFD166] uppercase sm:text-xs">
        THE YEAR IN NUMBERS · 04
      </p>
      <div className="relative z-10 mt-2 flex h-[clamp(9rem,30vw,15rem)] w-full items-center justify-center sm:mt-3">
        <span
          className="absolute h-[clamp(9rem,30vw,15rem)] w-[clamp(9rem,30vw,15rem)] rounded-full border border-[#FFD166]/25"
          style={{ animation: 'tt-pulse-ring 2.6s ease-out infinite' }}
          aria-hidden="true"
        />
        <span
          className="absolute h-[clamp(7rem,24vw,12rem)] w-[clamp(7rem,24vw,12rem)] rounded-full border border-[#FFD166]/35"
          style={{ animation: 'tt-pulse-ring 2.6s ease-out 0.9s infinite' }}
          aria-hidden="true"
        />
        {dots.map((_, idx) => {
          const angle = (idx / dots.length) * Math.PI * 2 + elapsedSec * 0.35;
          const radius = 44 + (idx % 3) * 6;
          const left = 50 + Math.cos(angle) * radius;
          const top = 50 + Math.sin(angle) * radius * 0.8;
          return (
            <span
              key={idx}
              className="absolute h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                backgroundColor: idx % 2 ? '#FFD166' : '#A9C4FF',
                opacity: reducedMotion ? 0.8 : 0.35 + 0.55 * Math.abs(Math.sin(angle)),
              }}
              aria-hidden="true"
            />
          );
        })}
        <p className="font-display relative text-[clamp(4.2rem,19vw,10rem)] leading-none font-semibold tracking-[-0.05em] text-[#F8FAFF]">
          <KineticCounter
            target={65}
            suffix="+"
            durationMs={860}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
            triggerKey={scene.id}
          />
        </p>
      </div>
      <h2 className="relative z-10 font-display text-[clamp(1.3rem,4.4vw,2.6rem)] font-semibold tracking-[-0.02em] text-[#F8FAFF]">
        COMMUNITY REACH
      </h2>
      <p className="relative z-10 mt-1.5 text-[11px] tracking-[0.16em] text-white/70 uppercase sm:mt-2 sm:text-xs">
        Young minds discovering what technology could become
      </p>
      <FloatingWord delay={0.2} className="absolute bottom-[6%] left-[6%] hidden text-[10px] font-semibold tracking-[0.2em] text-[#FFD166]/60 uppercase md:block">
        LEARNERS · SESSIONS · TOUCHPOINTS
      </FloatingWord>
    </div>
  );
}

export function StatCertificatesScene({ content, scene, elapsedSec, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 3);
  const icons = [Award, CheckCircle2, Sparkles];

  return (
    <div className="relative mx-auto w-full max-w-4xl text-center">
      <AmbientShapes accent="#A9C4FF" isLight={false} elapsed={elapsedSec} />
      <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up">
        <p className="relative z-10 text-[11px] font-semibold tracking-[0.24em] text-[#A9C4FF] uppercase sm:text-xs">
          THE YEAR IN NUMBERS · 05
        </p>
        <h2 className="relative z-10 font-display mt-2 text-[clamp(1.5rem,5vw,3.2rem)] leading-[1.06] font-semibold tracking-[-0.03em] text-[#F8FAFF]">
          BEHIND EVERY NUMBER IS A CHILD
          <br />
          <span className="text-[#A9C4FF]">WHO DISCOVERED SOMETHING NEW.</span>
        </h2>
      </Beat>

      <div className="relative z-10 mt-5 grid grid-cols-1 gap-2.5 sm:mt-7 sm:grid-cols-3 sm:gap-4">
        {content.programmes.map((p, idx) => {
          const Icon = icons[idx % icons.length];
          return (
            <Beat key={p.slug} at={t1 + idx * 0.32} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
              <div className="flex items-center gap-3 border border-white/15 bg-white/[0.05] p-3 text-left sm:flex-col sm:items-start sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2F6BFF]/25 text-[#A9C4FF]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] text-[#A9C4FF] sm:text-xs">{p.monthLabel}</p>
                  <p className="font-display text-base font-semibold text-[#F8FAFF] sm:mt-1 sm:text-lg">{p.shortName}</p>
                  <p className="mt-0.5 text-[11px] text-white/75 sm:mt-1.5 sm:text-xs">Certificates awarded</p>
                </div>
              </div>
            </Beat>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================================
   CHAPTER 04 — THE PEOPLE BEHIND THE PROGRESS
   ========================================================================= */

export function PeopleOpeningScene({ content, scene, elapsedSec, reducedMotion }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const dur = Math.max(2, lineEnd(scene, 0, 4) - t0);

  return (
    <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
      <AmbientShapes accent="#A9C4FF" isLight={false} elapsed={elapsedSec} />
      <Beat at={0.08} elapsed={elapsedSec} reducedMotion={reducedMotion} from="down">
        <p className="font-display text-[clamp(1.35rem,4.6vw,2.9rem)] leading-[1.1] font-semibold tracking-[-0.02em] text-[#F8FAFF]/92">
          PROGRAMMES DON&apos;T HAPPEN
          <br />
          BY THEMSELVES.
        </p>
      </Beat>

      <Beat at={t0 + dur * 0.45} elapsed={elapsedSec} reducedMotion={reducedMotion} from="slam" className="mt-4 sm:mt-6">
        <p className="text-balance font-display text-[clamp(1.9rem,6.5vw,4rem)] leading-[0.96] font-semibold tracking-[-0.03em] text-[#A9C4FF]">
          CORE CONTRIBUTORS IN 2026
        </p>
      </Beat>

      <div className="relative z-10 mt-4 grid w-full max-w-lg grid-cols-3 gap-2 sm:mt-6 sm:gap-4">
        {content.people.members.map((member, idx) => (
          <Beat
            key={member.id}
            at={t0 + dur * 0.62 + idx * 0.16}
            elapsed={elapsedSec}
            reducedMotion={reducedMotion}
            from="scale"
          >
            <div
              className="overflow-hidden border-2"
              style={{ borderColor: member.accentColor, transform: `rotate(${idx === 1 ? 1.5 : -1.5}deg)` }}
            >
              {member.media.src && (
                <img
                  src={member.media.src}
                  alt={member.media.alt}
                  className="aspect-square w-full object-cover object-top"
                />
              )}
            </div>
            <p className="mt-1.5 text-[11px] font-semibold text-white/85 sm:text-sm">{member.name}</p>
          </Beat>
        ))}
      </div>
    </div>
  );
}

export function MemberRevealScene({ content, scene, elapsedSec, isPaused, reducedMotion, onInspectMedia }: SceneProps) {
  const member = content.people.members.find((m) => m.id === scene.refId) ?? content.people.members[0];
  if (member.id === 'member-martha') {
    return (
      <MarthaReveal
        content={content}
        member={member}
        scene={scene}
        elapsedSec={elapsedSec}
        isPaused={isPaused}
        reducedMotion={reducedMotion}
        onInspectMedia={onInspectMedia}
      />
    );
  }
  if (member.id === 'member-temple') {
    return (
      <TempleReveal
        content={content}
        member={member}
        scene={scene}
        elapsedSec={elapsedSec}
        isPaused={isPaused}
        reducedMotion={reducedMotion}
        onInspectMedia={onInspectMedia}
      />
    );
  }
  return (
    <TrinityReveal
      content={content}
      member={member}
      scene={scene}
      elapsedSec={elapsedSec}
      isPaused={isPaused}
      reducedMotion={reducedMotion}
      onInspectMedia={onInspectMedia}
    />
  );
}

type Member = SceneProps['content']['people']['members'][number];

function contributionIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes('strateg') || lower.includes('plan')) return ClipboardList;
  if (lower.includes('visual') || lower.includes('design')) return Palette;
  if (lower.includes('creative')) return Sparkles;
  if (lower.includes('communication') || lower.includes('brand')) return Megaphone;
  if (lower.includes('story') || lower.includes('content')) return PenTool;
  if (lower.includes('teaching') || lower.includes('facilitation')) return GraduationCap;
  if (lower.includes('execution')) return Rocket;
  if (lower.includes('delivery')) return Presentation;
  return Layers;
}

function MarthaReveal({
  member,
  scene,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: SceneProps & { member: Member }) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 4.6);
  const t2 = lineStart(scene, 2, 9.8);
  const accent = member.accentColor;

  return (
    <div className="relative mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-10">
      <AmbientShapes accent={accent} isLight={false} elapsed={elapsedSec} />
      <FloatingWord className="font-display pointer-events-none absolute top-1/2 left-1/2 -z-0 hidden -translate-x-1/2 -translate-y-1/2 text-[18vw] leading-none font-bold tracking-[-0.05em] text-white/[0.03] uppercase select-none lg:block">
        MARTHA
      </FloatingWord>

      <div className="relative z-10 mx-auto w-full max-w-[240px] sm:max-w-[300px] lg:col-span-5 lg:max-w-none">
        <div
          className="absolute -inset-3 border-2"
          style={{ borderColor: `${accent}66`, transform: 'rotate(-3deg)' }}
          aria-hidden="true"
        />
        <PhotoCard
          slot={member.media}
          at={t0 + 0.05}
          elapsed={elapsedSec}
          reducedMotion={reducedMotion}
          isPaused={isPaused}
          theme="dark"
          from="left"
          rotate={2}
          parallax={0.9}
          aspectClass="aspect-[4/5]"
          onInspect={onInspectMedia}
        />
        <Beat at={t1} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale" className="mt-3">
          <p
            className="font-display inline-block -rotate-1 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] uppercase sm:text-xs"
            style={{ backgroundColor: accent, color: '#151015' }}
          >
            THE VOICE &amp; VISUAL STORYTELLER
          </p>
        </Beat>
      </div>

      <div className="relative z-10 lg:col-span-7">
        <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="right">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase sm:text-xs" style={{ color: accent }}>
            CORE CONTRIBUTOR 01 · CONTENT LEAD · DESIGN · CREATIVE DIRECTION
          </p>
          <h2 className="font-display mt-1 text-[clamp(2.6rem,9vw,5.4rem)] leading-[0.9] font-semibold tracking-[-0.04em] text-[#F8FAFF]">
            MARTHA
          </h2>
        </Beat>

        <div className="mt-3 grid grid-cols-1 gap-1.5 sm:mt-4 sm:grid-cols-2 sm:gap-2">
          {member.contributions.map((item, idx) => {
            const Icon = contributionIcon(item);
            return (
              <Beat key={item} at={t1 + idx * 0.3} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
                <span className="flex items-center gap-2 border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11px] text-white/90 sm:text-sm">
                  <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} aria-hidden="true" />
                  {item}
                </span>
              </Beat>
            );
          })}
        </div>

        <Beat at={t2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-3 sm:mt-4">
          <p className="font-display text-[clamp(1rem,3.2vw,1.55rem)] leading-tight font-semibold text-white/90">
            She gave the journey its <span style={{ color: accent }}>voice</span> and its{' '}
            <span style={{ color: accent }}>look</span>.
          </p>
        </Beat>
      </div>
    </div>
  );
}

function TempleReveal({
  member,
  scene,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: SceneProps & { member: Member }) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 4.8);
  const t2 = lineStart(scene, 2, 8.2);
  const accent = member.accentColor;

  return (
    <div className="relative mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-10">
      <AmbientShapes accent={accent} isLight={false} elapsed={elapsedSec} />

      <div className="relative z-10 order-2 lg:order-1 lg:col-span-7">
        <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase sm:text-xs" style={{ color: accent }}>
            CORE CONTRIBUTOR 02 · EDUCATOR &amp; PROGRAMME CONTRIBUTOR
          </p>
          <h2 className="font-display mt-1 text-[clamp(2.6rem,9vw,5.4rem)] leading-[0.9] font-semibold tracking-[-0.04em] text-[#F8FAFF]">
            TEMPLE
          </h2>
          <p className="font-display mt-1 text-[clamp(0.9rem,2.8vw,1.35rem)] font-semibold tracking-[0.05em] uppercase" style={{ color: accent }}>
            PLANNING. TEACHING. EXECUTION.
          </p>
        </Beat>

        <div className="mt-3 flex flex-col gap-1.5 sm:mt-4">
          {member.contributions.map((item, idx) => {
            const width = [100, 88, 76, 64, 94][idx % 5];
            return (
              <Beat key={item} at={t1 + idx * 0.26} elapsed={elapsedSec} reducedMotion={reducedMotion} from="left">
                <div
                  className="flex items-center justify-between gap-3 border-l-2 px-3 py-1.5"
                  style={{
                    borderColor: accent,
                    width: `${width}%`,
                    backgroundColor: 'rgba(255,255,255,0.05)',
                  }}
                >
                  <span className="text-[11px] text-white/90 sm:text-sm">{item}</span>
                  <span className="h-1 w-1 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
                </div>
              </Beat>
            );
          })}
        </div>

        <Beat at={t2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-3 sm:mt-4">
          <div className="flex flex-wrap gap-1.5">
            {['Easter Takeover', 'TechVerse 2.0', 'Frostforge 2.0'].map((p) => (
              <span
                key={p}
                className="border px-2.5 py-1 text-[11px] font-medium text-white/90 sm:text-xs"
                style={{ borderColor: `${accent}88`, backgroundColor: `${accent}1a` }}
              >
                {p}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-white/75 sm:text-sm">Turning plans into experiences across all three.</p>
        </Beat>
      </div>

      <div className="relative z-10 order-1 mx-auto w-full max-w-[230px] sm:max-w-[290px] lg:order-2 lg:col-span-5 lg:max-w-none">
        <div
          className="animate-tt-spin-slow pointer-events-none absolute -inset-5 rounded-full border border-dashed"
          style={{ borderColor: `${accent}55` }}
          aria-hidden="true"
        />
        <PhotoCard
          slot={member.media}
          at={t0 + 0.08}
          elapsed={elapsedSec}
          reducedMotion={reducedMotion}
          isPaused={isPaused}
          theme="dark"
          from="right"
          rotate={-2}
          parallax={0.9}
          aspectClass="aspect-square"
          onInspect={onInspectMedia}
        />
      </div>
    </div>
  );
}

function TrinityReveal({
  member,
  scene,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: SceneProps & { member: Member }) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 4.8);
  const t2 = lineStart(scene, 2, 8.2);
  const accent = member.accentColor;
  const letters = 'TRINITY'.split('');

  return (
    <div className="relative mx-auto grid w-full max-w-[1180px] grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-10">
      <AmbientShapes accent={accent} isLight={false} elapsed={elapsedSec} />

      <div className="relative z-10 mx-auto w-full max-w-[240px] sm:max-w-[300px] lg:col-span-5 lg:max-w-none">
        <div
          className="absolute -inset-3"
          style={{
            background: `linear-gradient(135deg, ${accent}55, transparent 55%)`,
            clipPath: 'polygon(0 0, 100% 0, 82% 100%, 0 100%)',
          }}
          aria-hidden="true"
        />
        <PhotoCard
          slot={member.media}
          at={t0 + 0.05}
          elapsed={elapsedSec}
          reducedMotion={reducedMotion}
          isPaused={isPaused}
          theme="dark"
          from="scale"
          rotate={1.5}
          parallax={0.9}
          aspectClass="aspect-[4/5]"
          onInspect={onInspectMedia}
        />
      </div>

      <div className="relative z-10 lg:col-span-7">
        <Beat at={t0} elapsed={elapsedSec} reducedMotion={reducedMotion} from="right">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase sm:text-xs" style={{ color: accent }}>
            CORE CONTRIBUTOR 03 · EDUCATOR &amp; PROGRAMME CONTRIBUTOR
          </p>
          <h2
            className="font-display mt-1 flex text-[clamp(2.6rem,9vw,5.4rem)] leading-[0.9] font-semibold tracking-[-0.04em] text-[#F8FAFF]"
            aria-label="Trinity"
          >
            {letters.map((letter, idx) => {
              const shown = reducedMotion || elapsedSec >= t0 + idx * 0.05;
              return (
                <span
                  key={`${letter}-${idx}`}
                  className="inline-block transition-all duration-500"
                  style={{
                    opacity: shown ? 1 : 0,
                    transform: shown ? 'translate3d(0,0,0) rotate(0)' : 'translate3d(0, 26px, 0) rotate(6deg)',
                  }}
                >
                  {letter}
                </span>
              );
            })}
          </h2>
        </Beat>

        <div className="mt-3 grid grid-cols-1 gap-1.5 sm:mt-4 sm:grid-cols-2 sm:gap-2">
          {member.contributions.map((item, idx) => (
            <Beat key={item} at={t1 + idx * 0.28} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
              <span className="flex items-center gap-2 border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-[11px] text-white/90 sm:text-sm">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} aria-hidden="true" />
                {item}
              </span>
            </Beat>
          ))}
        </div>

        <Beat at={t2} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="mt-3 sm:mt-4">
          <p className="font-display text-[clamp(1rem,3.2vw,1.5rem)] leading-tight font-semibold text-white/90">
            Every experience, <span style={{ color: accent }}>made to happen</span>.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {['Easter Takeover', 'TechVerse 2.0', 'Frostforge 2.0'].map((p) => (
              <span
                key={p}
                className="border px-2.5 py-1 text-[11px] text-white/85 sm:text-xs"
                style={{ borderColor: `${accent}77` }}
              >
                {p}
              </span>
            ))}
          </div>
        </Beat>
      </div>
    </div>
  );
}

export function PeopleCollectiveScene({ content, scene, elapsedSec, isPaused, reducedMotion, onInspectMedia }: SceneProps) {
  const t0 = lineStart(scene, 0, 0);
  const t1 = lineStart(scene, 1, 6);
  const show = (at: number) => reducedMotion || elapsedSec >= at;

  return (
    <div className="relative mx-auto w-full max-w-[1100px] text-center">
      <AmbientShapes accent="#A9C4FF" isLight={false} elapsed={elapsedSec} />
      <Confetti active={show(t0 + 0.3)} colors={['#E8B89A', '#6EA3FF', '#8CE2CF', '#F8FAFF']} count={14} />

      <div className="relative z-10 mx-auto grid max-w-2xl grid-cols-3 gap-2 sm:gap-4">
        {content.people.members.map((member, idx) => (
          <Beat key={member.id} at={t0 + 0.12 + idx * 0.28} elapsed={elapsedSec} reducedMotion={reducedMotion} from="scale">
            <div
              className="overflow-hidden border-2"
              style={{
                borderColor: member.accentColor,
                transform: `rotate(${idx === 0 ? -3 : idx === 2 ? 3 : 0}deg)`,
              }}
            >
              {member.media.src && (
                <img
                  src={member.media.src}
                  alt={member.media.alt}
                  className="aspect-square w-full object-cover object-top"
                />
              )}
            </div>
            <p className="font-display mt-1.5 text-xs font-semibold text-white/90 sm:text-base">{member.name}</p>
            <p className="hidden text-[10px] text-white/55 sm:block sm:text-xs">{member.roleLabel}</p>
          </Beat>
        ))}
      </div>

      <Beat at={t0 + 0.5} elapsed={elapsedSec} reducedMotion={reducedMotion} from="slam" className="relative z-10 mt-4 sm:mt-6">
        <h2 className="font-display text-[clamp(1.55rem,5.6vw,3.8rem)] leading-[0.98] font-semibold tracking-[-0.03em] text-[#F8FAFF]">
          THREE PEOPLE.
          <br />
          <span className="text-[#A9C4FF]">ONE VISION.</span>
          <br />
          A YEAR OF IMPACT.
        </h2>
      </Beat>

      <Beat at={t1} elapsed={elapsedSec} reducedMotion={reducedMotion} from="up" className="relative z-10 mt-3 sm:mt-4">
        <p className="font-display mx-auto max-w-xl text-sm font-semibold text-[#A9C4FF] sm:text-lg">
          The team was small. The commitment was anything but.
        </p>
      </Beat>
    </div>
  );
}
