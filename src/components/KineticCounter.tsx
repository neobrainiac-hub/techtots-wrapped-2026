import { useEffect, useRef, useState } from 'react';

interface KineticCounterProps {
  target: number;
  suffix?: string;
  padLength?: number;
  durationMs?: number;
  reducedMotion?: boolean;
  isPaused?: boolean;
  triggerKey?: string | number;
  className?: string;
}

export function KineticCounter({
  target,
  suffix = '',
  padLength = 0,
  durationMs = 950,
  reducedMotion = false,
  isPaused = false,
  triggerKey = 0,
  className = '',
}: KineticCounterProps) {
  const [value, setValue] = useState(reducedMotion ? target : 0);
  const elapsedRef = useRef(0);
  const lastRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    elapsedRef.current = 0;
    lastRef.current = null;
    if (reducedMotion) {
      setValue(target);
      return;
    }
    setValue(0);
  }, [target, reducedMotion, triggerKey]);

  useEffect(() => {
    if (reducedMotion || isPaused || elapsedRef.current >= durationMs) {
      lastRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastRef.current === null) lastRef.current = now;
      const delta = Math.min(80, now - lastRef.current);
      lastRef.current = now;
      elapsedRef.current = Math.min(durationMs, elapsedRef.current + delta);
      const t = elapsedRef.current / durationMs;
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));

      if (elapsedRef.current < durationMs) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastRef.current = null;
    };
  }, [target, durationMs, reducedMotion, isPaused, triggerKey]);

  const formatted = padLength > 0 ? String(value).padStart(padLength, '0') : String(value);

  return (
    <span className={`tabular-nums ${className}`}>
      {formatted}
      {suffix}
    </span>
  );
}
