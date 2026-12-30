import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';
import { CloseButton } from '../CloseButton';

/**
 * Props for the floating {@link ActionBar} selection toolbar.
 */
interface ActionBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Controls whether the floating toolbar is rendered. */
  opened: boolean;
  /** Number of currently selected items displayed in the leading counter pill. */
  selectedCount?: number;
  /** Custom label overriding the default `"{selectedCount} selected"` readout. */
  selectedLabel?: React.ReactNode;
  /** Action buttons or controls rendered in the toolbar body. */
  actions?: React.ReactNode;
  /** Called when the close button or `Escape` key is activated. */
  onClose?: () => void;
  /** Shows the trailing dismiss button when `onClose` is provided. @default true */
  withCloseButton?: boolean;
  /** Accessible label for the dismiss button. @default 'Clear selection' */
  closeButtonLabel?: string;
  /**
   * Viewport anchor preset for the floating toolbar.
   * @default 'bottom'
   */
  position?: 'bottom' | 'bottom-left' | 'bottom-right' | 'top';
  /** Uses fixed viewport positioning when `true`, or absolute positioning inside a container when `false`. @default true */
  fixed?: boolean;
  /** Explicit CSS `z-index`. @default 60 */
  zIndex?: number;
  /** Renders inside a portal mounted to `document.body` when `true`. @default false */
  withinPortal?: boolean;
  /** Optional portal target element when `withinPortal` is enabled. */
  portalTarget?: HTMLElement | null;
}

const positionClasses: Record<
  NonNullable<ActionBarProps['position']>,
  string
> = {
  bottom: 'bottom-5 left-1/2',
  'bottom-left': 'bottom-5 left-4 sm:left-5',
  'bottom-right': 'bottom-5 right-4 sm:right-5',
  top: 'top-5 left-1/2',
};

/**
 * Floating Windows Fluent 2 bottom selection toolbar with roving keyboard navigation (`role="toolbar"`).
 *
 * @remarks
 * Supports `ArrowLeft` / `ArrowRight` / `Home` / `End` focus movement across enabled
 * action controls and `Escape` dismissal when `onClose` is provided.
 *
 * @example
 * ```tsx
 * <ActionBar
 *   opened={selected.length > 0}
 *   selectedCount={selected.length}
 *   onClose={() => setSelected([])}
 * >
 *   <Button size="sm" variant="ghost">Archive</Button>
 *   <Button size="sm" variant="danger">Delete</Button>
 * </ActionBar>
 * ```
 */
const ActionBar = React.forwardRef<HTMLDivElement, ActionBarProps>(
  (
    {
      opened,
      selectedCount,
      selectedLabel,
      actions,
      children,
      onClose,
      withCloseButton = true,
      closeButtonLabel = 'Clear selection',
      position = 'bottom',
      fixed = true,
      zIndex = 60,
      withinPortal = false,
      portalTarget,
      className,
      style,
      onKeyDown,
      'aria-label': ariaLabel = 'Selection actions',
      ...rest
    },
    ref
  ) => {
    const toolbarRef = React.useRef<HTMLDivElement>(null);
    const mergedRef = useMergedRef(toolbarRef, ref);
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
      setMounted(true);
    }, []);

    React.useEffect(() => {
      if (!opened || !onClose || typeof document === 'undefined') return;
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [opened, onClose]);

    if (!opened) return null;

    const handleToolbarKeyDown = (
      event: React.KeyboardEvent<HTMLDivElement>
    ) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;

      const root = toolbarRef.current;
      if (!root) return;

      const items = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [role="button"]:not([aria-disabled="true"]), a[href]'
        )
      );
      if (items.length === 0) return;

      const activeIndex = items.indexOf(document.activeElement as HTMLElement);
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const nextIndex =
          activeIndex >= 0 ? (activeIndex + 1) % items.length : 0;
        items[nextIndex]?.focus();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prevIndex =
          activeIndex >= 0
            ? (activeIndex - 1 + items.length) % items.length
            : items.length - 1;
        items[prevIndex]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    const showCounter =
      selectedLabel !== undefined || selectedCount !== undefined;
    const counterContent =
      selectedLabel ??
      (selectedCount !== undefined ? `${selectedCount} selected` : null);
    const showClose = withCloseButton && Boolean(onClose);

    const toolbar = (
      <div
        ref={mergedRef}
        role="toolbar"
        aria-orientation="horizontal"
        aria-label={ariaLabel}
        onKeyDown={handleToolbarKeyDown}
        className={cn(
          'win-ui win-popover-enter flex max-w-[calc(100vw-1.5rem)] flex-wrap items-center gap-2 rounded-win-lg border border-border/80 bg-popover/95 px-3 py-2 text-popover-foreground shadow-win-lg backdrop-blur-xl',
          fixed ? 'fixed' : 'absolute',
          positionClasses[position],
          className
        )}
        style={{
          zIndex,
          ...(position === 'bottom' || position === 'top'
            ? { transform: 'translateX(-50%)' }
            : undefined),
          ...style,
        }}
        {...rest}
      >
        {showCounter ? (
          <div className="flex shrink-0 items-center gap-2 pr-1">
            <span className="inline-flex items-center rounded-md bg-primary-soft px-2 py-0.5 text-xs font-semibold tabular-nums text-primary-soft-foreground">
              {counterContent}
            </span>
            <span aria-hidden="true" className="h-4 w-px bg-border/80" />
          </div>
        ) : null}

        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {actions}
          {children}
        </div>

        {showClose ? (
          <div className="flex shrink-0 items-center pl-1">
            <span aria-hidden="true" className="mr-2 h-4 w-px bg-border/80" />
            <CloseButton
              size="sm"
              aria-label={closeButtonLabel}
              onClick={onClose}
            />
          </div>
        ) : null}
      </div>
    );

    if (!withinPortal) return toolbar;
    if (!mounted || typeof document === 'undefined') return null;
    return createPortal(toolbar, portalTarget ?? document.body);
  }
);

ActionBar.displayName = 'ActionBar';

export { ActionBar };
export type { ActionBarProps };
