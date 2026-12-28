import { X } from 'lucide-react';
import type { MediaSlot } from '../types/wrapped';

interface MediaLightboxProps {
  slot: MediaSlot | null;
  onClose: () => void;
}

export function MediaLightbox({ slot, onClose }: MediaLightboxProps) {
  if (!slot || !slot.src) return null;

  return (
    <div
      className="animate-subtle-fade fixed inset-0 z-50 flex flex-col bg-[#050814]/95 px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-xl sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={slot.caption}
      onClick={onClose}
    >
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between pb-4">
        <p className="truncate pr-4 text-sm text-[#F8FAFF]/88">{slot.caption}</p>
        <button
          type="button"
          onClick={onClose}
          className="flex min-h-[40px] shrink-0 items-center gap-2 px-3 text-sm font-medium text-[#A9C4FF] transition-colors hover:text-[#F8FAFF]"
          aria-label="Close photograph viewer"
        >
          <span>Close</span>
          <X className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
        </button>
      </div>

      <div
        className="mx-auto flex min-h-0 w-full max-w-[1320px] flex-1 items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={slot.src}
          alt={slot.alt}
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full object-contain"
        />
      </div>
    </div>
  );
}
