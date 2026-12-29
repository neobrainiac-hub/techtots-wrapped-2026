import { gsap } from 'gsap';
import { useLayoutEffect, useRef, type RefObject } from 'react';

type BuildEntrance = (timeline: gsap.core.Timeline, root: HTMLElement) => void;

interface EntranceOptions {
  reducedMotion?: boolean;
  /** Change this value to replay the entrance (e.g. a panel opening). */
  playKey?: unknown;
}

/**
 * Plays a one-off GSAP entrance timeline whenever the element mounts or
 * `playKey` changes. Reduced motion jumps straight to the settled state, so
 * every element ends fully visible without animating.
 */
export function useGsapEntrance(
  ref: RefObject<HTMLElement | null>,
  build: BuildEntrance,
  { reducedMotion = false, playKey }: EntranceOptions = {}
) {
  const buildRef = useRef(build);
  buildRef.current = build;

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
      buildRef.current(timeline, root);
      if (reducedMotion) timeline.progress(1);
    }, root);

    return () => context.revert();
  }, [ref, reducedMotion, playKey]);
}
