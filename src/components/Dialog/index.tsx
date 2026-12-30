import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';
import { useStableId } from '@/hooks/useStableId';
import { CloseButton } from '../CloseButton';

/**
 * Corner preset or explicit edge offsets for {@link Dialog}.
 */
type DialogPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left'
  | 'center'
  | 'bottom-center'
  | 'top-center'
  | {
      top?: number | string;
      right?: number | string;
      bottom?: number | string;
      left?: number | string;
    };

/**
 * Props for the floating {@link Dialog} panel component.
 */
interface DialogProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'title'
> {
  /** Controls whether the dialog panel is open. */
  opened: boolean;
  /** Called when the dialog requests dismissal (close button, Escape, or backdrop click). */
  onClose?: () => void;
  /** Renders a trailing close button inside the header. @default true */
  withCloseButton?: boolean;
  /** Accessible label for the close button. @default 'Close dialog' */
  closeButtonLabel?: string;
  /**
   * Corner preset or explicit viewport edge coordinates.
   * @default 'bottom-right'
   */
  position?: DialogPosition;
  /** Optional heading text wired automatically via `aria-labelledby`. */
  title?: React.ReactNode;
  /** Footer action controls aligned to the trailing edge. */
  actions?: React.ReactNode;
  /**
   * When `true`, renders a dimmed backdrop scrim, sets `aria-modal="true"`,
   * and restores focus to the trigger element on close.
   * @default false
   */
  modal?: boolean;
  /** Dismisses the dialog when pressing `Escape`. @default true */
  closeOnEscape?: boolean;
  /** Dismisses the dialog on outside click. Defaults to `true` when `modal` is enabled. */
  closeOnClickOutside?: boolean;
  /** Width preset of the floating panel. @default 'sm' */
  size?: 'sm' | 'md' | 'lg';
  /** Explicit CSS `z-index`. @default 70 */
  zIndex?: number;
  /** Portals the dialog into `document.body` when `true`. @default false */
  withinPortal?: boolean;
  /** Optional portal target container. */
  portalTarget?: HTMLElement | null;
}

const presetPositionClass: Record<Exclude<DialogPosition, object>, string> = {
  'bottom-right': 'bottom-4 right-4 sm:bottom-5 sm:right-5',
  'bottom-left': 'bottom-4 left-4 sm:bottom-5 sm:left-5',
  'top-right': 'top-4 right-4 sm:top-5 sm:right-5',
  'top-left': 'top-4 left-4 sm:top-5 sm:left-5',
  'bottom-center': 'bottom-4 left-1/2 sm:bottom-5',
  'top-center': 'top-4 left-1/2 sm:top-5',
  center: 'top-1/2 left-1/2',
};

const sizeClass: Record<NonNullable<DialogProps['size']>, string> = {
  sm: 'w-[min(360px,calc(100vw-3rem))]',
  md: 'w-[min(440px,calc(100vw-3rem))]',
  lg: 'w-[min(540px,calc(100vw-3rem))]',
};

function toCssLength(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return typeof value === 'number' ? `${value}px` : value;
}

/**
 * Floating Windows Fluent 2 corner or centered dialog panel supporting both non-blocking
 * utility panels and modal overlays.
 *
 * @example
 * ```tsx
 * <Dialog
 *   opened={opened}
 *   onClose={() => setOpened(false)}
 *   position="bottom-right"
 *   title="Subscribe to updates"
 *   actions={<Button size="sm" onClick={() => setOpened(false)}>Done</Button>}
 * >
 *   Get release notes whenever a new version ships.
 * </Dialog>
 * ```
 */
const Dialog = React.forwardRef<HTMLDivElement, DialogProps>(
  (
    {
      opened,
      onClose,
      withCloseButton = true,
      closeButtonLabel = 'Close dialog',
      position = 'bottom-right',
      title,
      actions,
      modal = false,
      closeOnEscape = true,
      closeOnClickOutside,
      size = 'sm',
      zIndex = 70,
      withinPortal = false,
      portalTarget,
      className,
      style,
      children,
      'aria-label': ariaLabel,
      ...rest
    },
    ref
  ) => {
    const panelRef = React.useRef<HTMLDivElement>(null);
    const mergedRef = useMergedRef(panelRef, ref);
    const titleId = useStableId('win-dialog-title');
    const previousFocusRef = React.useRef<HTMLElement | null>(null);
    const [mounted, setMounted] = React.useState(false);

    const dismissOnOutside = closeOnClickOutside ?? modal;

    React.useEffect(() => {
      setMounted(true);
    }, []);

    React.useEffect(() => {
      if (!opened || typeof document === 'undefined') return;

      if (modal) {
        previousFocusRef.current = document.activeElement as HTMLElement | null;
        panelRef.current?.focus({ preventScroll: true });
      }

      const handleKeyDown = (event: KeyboardEvent) => {
        if (closeOnEscape && event.key === 'Escape') {
          event.stopPropagation();
          onClose?.();
        }
      };

      const handlePointerDown = (event: PointerEvent) => {
        if (!dismissOnOutside || modal) return;
        const panel = panelRef.current;
        if (panel && !panel.contains(event.target as Node)) {
          onClose?.();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('pointerdown', handlePointerDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('pointerdown', handlePointerDown);
        if (modal) {
          previousFocusRef.current?.focus?.({ preventScroll: true });
        }
      };
    }, [opened, modal, closeOnEscape, dismissOnOutside, onClose]);

    if (!opened) return null;

    const isPreset = typeof position === 'string';
    const customPositionStyle: React.CSSProperties = isPreset
      ? {}
      : {
          ...(position.top !== undefined
            ? { top: toCssLength(position.top) }
            : {}),
          ...(position.right !== undefined
            ? { right: toCssLength(position.right) }
            : {}),
          ...(position.bottom !== undefined
            ? { bottom: toCssLength(position.bottom) }
            : {}),
          ...(position.left !== undefined
            ? { left: toCssLength(position.left) }
            : {}),
        };

    const panel = (
      <div
        ref={mergedRef}
        role="dialog"
        aria-modal={modal ? 'true' : 'false'}
        aria-labelledby={title !== undefined ? titleId : undefined}
        aria-label={title === undefined ? (ariaLabel ?? 'Dialog') : undefined}
        tabIndex={-1}
        className={cn(
          'win-ui win-popover-enter fixed flex flex-col gap-3 rounded-win-lg border border-border/80 bg-popover/95 p-4 text-popover-foreground shadow-win-lg outline-none backdrop-blur-xl',
          sizeClass[size],
          isPreset ? presetPositionClass[position] : undefined,
          className
        )}
        style={{
          zIndex: modal ? zIndex + 1 : zIndex,
          ...(isPreset &&
          (position === 'bottom-center' || position === 'top-center')
            ? { transform: 'translateX(-50%)' }
            : isPreset && position === 'center'
              ? { transform: 'translate(-50%, -50%)' }
              : undefined),
          ...customPositionStyle,
          ...style,
        }}
        {...rest}
      >
        {title !== undefined || (withCloseButton && onClose) ? (
          <div className="flex items-start justify-between gap-3">
            {title !== undefined ? (
              <h2
                id={titleId}
                className="min-w-0 flex-1 text-sm font-semibold leading-snug tracking-[-0.015em] text-foreground"
              >
                {title}
              </h2>
            ) : (
              <span className="flex-1" />
            )}
            {withCloseButton && onClose ? (
              <CloseButton
                size="sm"
                aria-label={closeButtonLabel}
                onClick={onClose}
              />
            ) : null}
          </div>
        ) : null}

        {children !== undefined ? (
          <div className="min-w-0 text-[13px] leading-relaxed text-muted-foreground">
            {children}
          </div>
        ) : null}

        {actions !== undefined ? (
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            {actions}
          </div>
        ) : null}
      </div>
    );

    const content = modal ? (
      <>
        <div
          aria-hidden="true"
          data-testid="win-dialog-backdrop"
          className="fixed inset-0 bg-black/30 backdrop-blur-[4px]"
          style={{ zIndex }}
          onClick={() => {
            if (dismissOnOutside) onClose?.();
          }}
        />
        {panel}
      </>
    ) : (
      panel
    );

    if (!withinPortal) return content;
    if (!mounted || typeof document === 'undefined') return null;
    return createPortal(content, portalTarget ?? document.body);
  }
);

Dialog.displayName = 'Dialog';

export { Dialog };
export type { DialogProps, DialogPosition };
