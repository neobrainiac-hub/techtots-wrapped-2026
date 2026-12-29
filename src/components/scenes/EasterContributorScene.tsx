import { gsap } from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { MediaSlotFrame } from '../MediaSlotFrame';
import type { SceneProps } from './SceneProps';
import { AmbientShapes, lineEnd, lineStart } from './StagePrimitives';

/**
 * Easter Takeover contributor acknowledgement.
 *
 * A paused GSAP timeline is positioned from the film clock on every frame, so
 * pausing, seeking and replaying keep the reveal aligned with the narration.
 */
export function EasterContributorScene({
  content,
  scene,
  elapsedSec,
  isPaused,
  reducedMotion,
  onInspectMedia,
}: SceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const programme = content.programmes.find((p) => p.slug === scene.refId);
  const contributor = programme?.contributor;

  const mentionAt = lineStart(scene, 1, 3);
  const designationAt = lineStart(scene, 2, 4.7);
  const closingAt = lineStart(scene, 3, 8.1);
  const outroAt = lineEnd(scene, 3, 11.3);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      timelineRef.current = gsap
        .timeline({ paused: true, defaults: { ease: 'power3.out' } })
        // "…had more hands behind it"
        .to('.ec-highlights', { autoAlpha: 0, y: -28, scale: 0.96, duration: 0.7, ease: 'power2.in' }, 0.3)
        .fromTo('.ec-eyebrow', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.9)
        .fromTo('.ec-lead', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 1)
        .fromTo('.ec-frame', { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.8 }, 1)
        // "A special mention to Darell"
        .to('.ec-lead', { autoAlpha: 0, y: -24, duration: 0.35, ease: 'power2.in' }, mentionAt - 0.2)
        .fromTo(
          '.ec-photo',
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut' },
          mentionAt
        )
        .fromTo('.ec-photo-inner', { scale: 1.12 }, { scale: 1, duration: 1.5 }, mentionAt)
        .fromTo(
          '.ec-letter',
          { autoAlpha: 0, yPercent: 60, rotate: -6 },
          { autoAlpha: 1, yPercent: 0, rotate: 0, duration: 0.55, stagger: 0.06 },
          mentionAt + 0.4
        )
        // "who also contributed to making that experience happen"
        .fromTo(
          '.ec-designation',
          { autoAlpha: 0, scale: 0.8, rotate: -4 },
          { autoAlpha: 1, scale: 1, rotate: -1, duration: 0.6, ease: 'back.out(1.6)' },
          designationAt
        )
        // "Every contribution has a place in the story of 2026"
        .fromTo('.ec-closing', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.7 }, closingAt)
        // Back to the Easter Takeover highlights
        .to('.ec-ack', { autoAlpha: 0, y: -24, duration: 0.6, ease: 'power2.in' }, outroAt)
        .fromTo(
          '.ec-highlights',
          { autoAlpha: 0, y: 32, scale: 0.96 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, immediateRender: false },
          outroAt + 0.5
        );
    }, rootRef);
    return () => {
      timelineRef.current = null;
      ctx.revert();
    };
  }, [mentionAt, designationAt, closingAt, outroAt]);

  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    // Reduced motion: show the settled acknowledgement, then the settled highlights.
    const settled = elapsedSec < outroAt ? outroAt : timeline.duration();
    timeline.time(reducedMotion ? settled : elapsedSec);
  }, [elapsedSec, reducedMotion, outroAt]);

  if (!programme || !contributor) return null;
  const { accent, ink, border } = programme.colors;

  return (
    <div ref={rootRef} className="relative mx-auto grid w-full max-w-5xl items-center">
      <AmbientShapes accent={accent} isLight elapsed={elapsedSec} />

      <div className="ec-ack relative z-10 col-start-1 row-start-1 grid items-center justify-items-center gap-5 text-center md:grid-cols-[minmax(0,300px)_1fr] md:gap-12 md:text-left">
        <div className="ec-frame w-[180px] border p-2 sm:w-[230px] md:w-full" style={{ borderColor: border }}>
          <div className="ec-photo">
            <div className="ec-photo-inner">
              <MediaSlotFrame
                slot={contributor.media}
                theme="light"
                compact
                reducedMotion={reducedMotion}
                isPaused={isPaused}
                onInspect={onInspectMedia}
              />
            </div>
          </div>
        </div>

        <div className="w-full md:justify-self-start">
          <p
            className="ec-eyebrow text-[11px] font-semibold tracking-[0.24em] uppercase sm:text-xs"
            style={{ color: accent }}
          >
            Special Mention · {programme.name}
          </p>

          <div className="mt-2 grid items-center">
            <p
              className="ec-lead font-display col-start-1 row-start-1 text-[clamp(1.7rem,5.6vw,3.4rem)] leading-[1] font-semibold tracking-[-0.03em]"
              style={{ color: ink }}
              aria-hidden="true"
            >
              MORE HANDS
              <br />
              BEHIND IT.
            </p>
            <h2
              className="font-display col-start-1 row-start-1 text-[clamp(3rem,11vw,6.5rem)] leading-[0.95] font-semibold tracking-[-0.04em] whitespace-nowrap uppercase"
              style={{ color: ink }}
              aria-label={contributor.name}
            >
              {contributor.name.split('').map((letter, idx) => (
                <span key={`${letter}-${idx}`} className="ec-letter inline-block" aria-hidden="true">
                  {letter}
                </span>
              ))}
            </h2>
          </div>

          <p
            className="ec-designation font-display mt-3 inline-block px-3 py-1.5 text-[clamp(0.8rem,2.4vw,1.1rem)] font-bold tracking-[0.1em] uppercase shadow-sm sm:px-4"
            style={{ backgroundColor: accent, color: '#FFF9F2' }}
          >
            {contributor.designation}
          </p>

          <p
            className="ec-closing font-display mt-4 max-w-md text-[clamp(1rem,2.6vw,1.4rem)] leading-snug font-medium max-md:mx-auto"
            style={{ color: ink }}
          >
            Every contribution has a place in the story of 2026.
          </p>
        </div>
      </div>

      <div className="ec-highlights relative z-10 col-start-1 row-start-1 text-center">
        <p
          className="font-display text-[clamp(1.9rem,6.4vw,4rem)] leading-[0.95] font-semibold tracking-[-0.035em] uppercase"
          style={{ color: ink }}
        >
          Easter <span style={{ color: accent }}>Takeover</span>
        </p>
        <div className="mx-auto mt-5 grid max-w-3xl grid-cols-3 gap-2 sm:gap-4">
          {programme.media.map((slot) => (
            <img
              key={slot.id}
              src={slot.src ?? undefined}
              alt={slot.alt}
              className={`aspect-[4/5] w-full border object-cover shadow-lg ${
                slot.objectPosition === 'top' ? 'object-top' : 'object-center'
              }`}
              style={{ borderColor: border }}
            />
          ))}
        </div>
        <p className="mt-4 text-[11px] font-semibold sm:text-sm" style={{ color: ink }}>
          {programme.highlights.join(' · ')}
        </p>
      </div>
    </div>
  );
}
