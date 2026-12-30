import {
  forwardRef,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Minus, X } from "@/internal/icons";
import { cn } from '@/utils';

interface FloatingWindowProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title'
> {
  /** Window header title. */
  title?: ReactNode;
  /** Controls visibility. @default true */
  opened?: boolean;
  /** Callback fired when close button is clicked. */
  onClose?: () => void;
  /** Initial screen position. */
  initialPosition?: { x: number; y: number };
  /** Default window width. @default 340 */
  width?: number;
  /** Renders as fixed overlay or contained absolute card. @default true */
  fixed?: boolean;
}

const FloatingWindow = forwardRef<HTMLDivElement, FloatingWindowProps>(
  (
    {
      className,
      style,
      title = 'Inspector',
      opened = true,
      onClose,
      initialPosition = { x: 24, y: 80 },
      width = 340,
      fixed = true,
      children,
      ...rest
    },
    ref
  ) => {
    const [pos, setPos] = useState(initialPosition);
    const [minimized, setMinimized] = useState(false);
    const dragRef = useRef<{
      startX: number;
      startY: number;
      origX: number;
      origY: number;
    } | null>(null);

    if (!opened) return null;

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
      if ((event.target as HTMLElement).closest('button')) return;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      dragRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        origX: pos.x,
        origY: pos.y,
      };
    };

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const maxX =
        typeof window !== 'undefined'
          ? Math.max(16, window.innerWidth - width - 16)
          : 9999;
      const maxY =
        typeof window !== 'undefined'
          ? Math.max(16, window.innerHeight - 64)
          : 9999;
      setPos({
        x: Math.min(maxX, Math.max(8, drag.origX + dx)),
        y: Math.min(maxY, Math.max(8, drag.origY + dy)),
      });
    };

    const handlePointerUp = () => {
      dragRef.current = null;
    };

    return (
      <div
        ref={ref}
        role="region"
        aria-label={typeof title === 'string' ? title : 'Floating window'}
        style={{
          width: `min(${width}px, calc(100vw - 16px))`,
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          ...style,
        }}
        className={cn(
          'win-ui',
          fixed ? 'fixed z-50' : 'absolute z-20',
          'border-border/90 bg-popover/95 text-popover-foreground shadow-win-lg overflow-hidden rounded-win-lg border backdrop-blur-xl',
          className
        )}
        {...rest}
      >
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="border-border/75 bg-muted/45 flex cursor-grab items-center justify-between gap-2 border-b px-3 py-2 active:cursor-grabbing select-none"
        >
          <div className="flex min-w-0 items-center gap-2">
            <span className="size-3 rounded-win-xs bg-win-accent" aria-hidden="true" />
            <span className="text-foreground truncate text-xs font-semibold">
              {title}
            </span>
          </div>
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMinimized((m) => !m)}
              aria-label={minimized ? 'Restore window' : 'Minimize window'}
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-6 w-8 items-center justify-center rounded-win-xs"
            >
              <Minus className="size-3" aria-hidden="true" />
            </button>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close window"
                className="text-muted-foreground hover:bg-[#c42b1c] hover:text-white inline-flex h-6 w-8 items-center justify-center rounded-win-xs transition-colors"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
        {!minimized ? <div className="p-4">{children}</div> : null}
      </div>
    );
  }
);

FloatingWindow.displayName = 'FloatingWindow';

export { FloatingWindow };
export type { FloatingWindowProps };
