import type { SurfaceTheme } from '../types/wrapped';

interface NarrationCaptionProps {
  text: string | null;
  speaker?: string;
  visible: boolean;
  theme?: SurfaceTheme;
  className?: string;
}

export function NarrationCaption({
  text,
  speaker,
  visible,
  theme = 'dark',
  className = '',
}: NarrationCaptionProps) {
  if (!visible) return null;

  const hasLine = Boolean(text && text.trim().length > 0);
  const isLight = theme === 'light';

  return (
    <div
      className={`pointer-events-none mx-auto flex min-h-[2.75rem] w-full max-w-3xl flex-col items-center justify-center px-2 text-center sm:min-h-[3.25rem] sm:px-4 ${className}`}
      role="status"
      aria-live="polite"
      aria-label="Documentary narration caption"
      style={{
        opacity: hasLine ? 1 : 0,
        transform: hasLine ? 'translate3d(0, 0, 0)' : 'translate3d(0, 6px, 0)',
        transition:
          'opacity 460ms cubic-bezier(0.22, 1, 0.36, 1), transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div
        className={`max-w-2xl px-3 py-1.5 text-balance sm:px-4 sm:py-2 ${
          isLight
            ? 'bg-[#FFFDF9]/86 text-[#11131A]/90 shadow-sm backdrop-blur-md'
            : 'bg-[#030714]/78 text-[#F8FAFF]/92 shadow-lg backdrop-blur-md'
        }`}
      >
        {speaker && (
          <p className="mb-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#2F6BFF] uppercase">
            {speaker}
          </p>
        )}
        <p className="text-xs leading-snug sm:text-[16px] sm:leading-relaxed">{text ?? ''}</p>
      </div>
    </div>
  );
}
