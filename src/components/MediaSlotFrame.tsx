import { Expand, Film, Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';
import type { MediaSlot, SurfaceTheme } from '../types/wrapped';

interface MediaSlotFrameProps {
  slot: MediaSlot;
  theme?: SurfaceTheme;
  kenBurns?: boolean;
  reducedMotion?: boolean;
  isPaused?: boolean;
  compact?: boolean;
  onInspect?: (slot: MediaSlot) => void;
  className?: string;
}

const ASPECT_CLASS: Record<MediaSlot['aspect'], string> = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '4/5': 'aspect-[4/5]',
  '1/1': 'aspect-square',
};

export function MediaSlotFrame({
  slot,
  theme = 'dark',
  kenBurns = false,
  reducedMotion = false,
  isPaused = false,
  compact = false,
  onInspect,
  className = '',
}: MediaSlotFrameProps) {
  const [hasError, setHasError] = useState(false);
  const showMedia = Boolean(slot.src) && !hasError;
  const canInspect = showMedia && slot.kind === 'image' && Boolean(onInspect);

  const isLight = theme === 'light';
  const borderClass = isLight ? 'border-black/12 bg-black/[0.04]' : 'border-white/15 bg-white/[0.04]';
  const captionClass = isLight ? 'text-black/62' : 'text-white/65';
  const metaClass = isLight ? 'text-black/55' : 'text-white/55';
  const labelClass = isLight ? 'text-black/82' : 'text-white/88';
  const iconBoxClass = isLight ? 'border-black/18 text-black/65' : 'border-white/20 text-white/75';

  const mediaContent = showMedia ? (
    slot.kind === 'video' ? (
      <video
        src={slot.src ?? undefined}
        controls
        playsInline
        preload="metadata"
        className="h-full w-full object-cover"
        onError={() => setHasError(true)}
      />
    ) : (
      <img
        src={slot.src ?? undefined}
        alt={slot.alt}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover transition-transform duration-700 ${
          canInspect ? 'group-hover:scale-[1.03]' : ''
        } ${
          slot.objectPosition === 'top'
            ? 'object-top'
            : slot.objectPosition === 'bottom'
              ? 'object-bottom'
              : 'object-center'
        } ${kenBurns && !reducedMotion && !canInspect ? 'animate-cinema-push' : ''}`}
        style={isPaused ? { animationPlayState: 'paused' } : undefined}
        onError={() => setHasError(true)}
      />
    )
  ) : (
    <div
      className={`flex h-full w-full flex-col justify-between ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      }`}
    >
      <div className={`flex items-center justify-between text-[11px] sm:text-xs ${metaClass}`}>
        <span className="tracking-wide">
          {slot.kind === 'video' ? 'Footage slot' : 'Photo slot'}
        </span>
        <span className="tabular-nums">{slot.aspect.replace('/', ' : ')}</span>
      </div>

      <div className="my-auto flex flex-col items-center justify-center gap-2.5 text-center">
        <div className={`flex h-10 w-10 items-center justify-center border ${iconBoxClass}`}>
          {slot.kind === 'video' ? (
            <Film className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <ImageIcon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          )}
        </div>
        <p className={`max-w-[220px] text-xs font-medium sm:text-sm ${labelClass}`}>{slot.label}</p>
        <p className={`max-w-[220px] text-[11px] ${metaClass}`}>
          {slot.missingNote ?? 'Add authentic photo in mediaManifest.ts'}
        </p>
      </div>

      <div className={`h-px w-full ${isLight ? 'bg-black/10' : 'bg-white/10'}`} />
    </div>
  );

  return (
    <figure className={`flex flex-col gap-2.5 ${className}`}>
      {canInspect ? (
        <button
          type="button"
          onClick={() => onInspect?.(slot)}
          className={`group relative block w-full overflow-hidden border text-left ${borderClass} ${ASPECT_CLASS[slot.aspect]}`}
          aria-label={`Inspect ${slot.caption}`}
        >
          {mediaContent}
          <span
            className="pointer-events-none absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center bg-black/58 text-white opacity-80 backdrop-blur-sm transition-opacity duration-200 sm:right-3 sm:bottom-3 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100"
            aria-hidden="true"
          >
            <Expand className="h-3.5 w-3.5" strokeWidth={1.8} />
          </span>
        </button>
      ) : (
        <div className={`relative w-full overflow-hidden border ${borderClass} ${ASPECT_CLASS[slot.aspect]}`}>
          {mediaContent}
        </div>
      )}

      <figcaption className={`text-xs leading-relaxed ${captionClass}`}>{slot.caption}</figcaption>
    </figure>
  );
}
