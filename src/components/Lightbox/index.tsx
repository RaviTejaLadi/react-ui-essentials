import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from "@/internal/icons";
import { cn } from '@/utils';

interface LightboxItem {
  src: string;
  alt: string;
  type?: 'image' | 'video';
  caption?: string;
}

interface LightboxProps {
  /** Media items to browse fullscreen. */
  items: LightboxItem[];
  /** Controls open state. */
  opened: boolean;
  /** Controlled active index. */
  index?: number;
  /** Initial index when opened uncontrolled. @default 0 */
  defaultIndex?: number;
  /** Index change callback. */
  onIndexChange?: (index: number) => void;
  /** Close callback. */
  onClose: () => void;
  className?: string;
}

/**
 * Fullscreen media Lightbox powered by native `<dialog>` with keyboard navigation
 * (ArrowLeft/ArrowRight/Escape), caption bar, and slide counter.
 */
const Lightbox = ({
  items,
  opened,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  onClose,
  className,
}: LightboxProps) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const isControlled = indexProp !== undefined;
  const activeIndex = isControlled ? indexProp : internalIndex;

  const goTo = (next: number) => {
    if (items.length === 0) return;
    const wrapped = (next + items.length) % items.length;
    if (!isControlled) setInternalIndex(wrapped);
    onIndexChange?.(wrapped);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (opened) {
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      }
    } else if (dialog.open) {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }
  }, [opened]);

  useEffect(() => {
    if (!opened) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goTo(activeIndex + 1);
      else if (e.key === 'ArrowLeft') goTo(activeIndex - 1);
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!opened || items.length === 0) return null;
  const item = items[Math.max(0, Math.min(items.length - 1, activeIndex))];

  return (
    <dialog
      ref={dialogRef}
      aria-label={item.alt || 'Media lightbox'}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className={cn(
        'win-ui',
        'fixed inset-0 m-0 h-screen max-h-none w-screen max-w-none border-0 bg-black/90 p-0 text-white backdrop:bg-black/85',
        className
      )}
    >
      <div className="relative flex h-full w-full flex-col items-center justify-center p-4 sm:p-8">
        <div className="absolute top-4 right-4 left-4 flex items-center justify-between gap-4">
          <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs tabular-nums backdrop-blur-md">
            {activeIndex + 1} / {items.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex max-h-[80vh] max-w-[90vw] items-center justify-center">
          {item.type === 'video' ? (
            <video
              src={item.src}
              controls
              playsInline
              className="max-h-[80vh] max-w-[90vw] rounded-win-md shadow-2xl"
            />
          ) : (
            <img
              src={item.src}
              alt={item.alt}
              className="max-h-[80vh] max-w-[90vw] rounded-win-md object-contain shadow-2xl"
            />
          )}
        </div>

        {items.length > 1 ? (
          <>
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center sm:left-4">
              <button
                type="button"
                aria-label="Previous media"
                onClick={() => goTo(activeIndex - 1)}
                className="pointer-events-auto inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center sm:right-4">
              <button
                type="button"
                aria-label="Next media"
                onClick={() => goTo(activeIndex + 1)}
                className="pointer-events-auto inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : null}

        {item.caption ? (
          <p className="absolute bottom-5 max-w-xl rounded-full bg-black/55 px-4 py-1.5 text-center text-xs text-white/90 backdrop-blur-md">
            {item.caption}
          </p>
        ) : null}
      </div>
    </dialog>
  );
};

Lightbox.displayName = 'Lightbox';

export { Lightbox };
export type { LightboxProps, LightboxItem };
