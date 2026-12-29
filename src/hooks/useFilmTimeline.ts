import { gsap } from 'gsap';
import { useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Builds a paused GSAP timeline for a scene element and positions it from the
 * film clock on every frame. Because the timeline is driven by the same clock
 * as the narration, pausing, seeking, restarting and reduced-motion all stay in
 * sync without any per-scene animation bookkeeping.
 */
export function useFilmTimeline(
  ref: RefObject<HTMLElement | null>,
  build: (timeline: gsap.core.Timeline) => void,
  elapsedSec: number,
  reducedMotion = false
) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      build(timeline);
      timelineRef.current = timeline;
    }, ref);

    return () => {
      timelineRef.current = null;
      context.revert();
    };
  }, [build, ref]);

  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;
    // Reduced motion jumps straight to the settled state of every reveal.
    timeline.time(reducedMotion ? timeline.duration() : elapsedSec);
  }, [elapsedSec, reducedMotion]);
}
