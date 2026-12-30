import {
  Fragment,
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ForwardedRef,
  type HTMLAttributes,
  type Key,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';
import { useStableId } from '@/hooks/useStableId';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Props for the {@link OverflowList} component.
 */
interface OverflowListProps<T> extends HTMLAttributes<HTMLDivElement> {
  /** Collection of items to render across a single horizontal row. */
  items: T[];
  /** Render function for each visible item and popover overflow entry. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Optional explicit cap on visible items (bypasses dynamic ResizeObserver measurement). */
  visibleCount?: number;
  /**
   * Optional custom renderer for the `+N` overflow indicator.
   * When omitted, renders a clickable badge button with an optional popover.
   */
  renderOverflow?: (overflowItems: T[], count: number) => ReactNode;
  /** Called whenever the built-in `+N` overflow button is clicked. */
  onOverflowClick?: (overflowItems: T[]) => void;
  /**
   * Opens a popover listing the overflow items when the built-in `+N` button is clicked.
   * @default true
   */
  showPopover?: boolean;
  /**
   * Direction from which overflowing items are collapsed.
   * @default 'end'
   */
  collapseFrom?: 'end' | 'start';
  /**
   * Horizontal gap in pixels between rendered items.
   * @default 6
   */
  gap?: number;
  /** Optional key extractor for items. */
  getKey?: (item: T, index: number) => Key;
  /** Custom label formatter for the overflow badge button. */
  overflowLabel?: (count: number) => string;
  /** Extra classes applied to the overflow popover surface. */
  popoverClassName?: string;
}

function OverflowListInner<T>(
  {
    items,
    renderItem,
    visibleCount,
    renderOverflow,
    onOverflowClick,
    showPopover = true,
    collapseFrom = 'end',
    gap = 6,
    getKey,
    overflowLabel = (count) => `+${count}`,
    popoverClassName,
    className,
    style,
    ...rest
  }: OverflowListProps<T>,
  ref: ForwardedRef<HTMLDivElement>
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(containerRef, ref);
  const popoverId = useStableId('overflow-list');

  const [measuredCount, setMeasuredCount] = useState<number>(items.length);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const isControlledCount = visibleCount !== undefined;

  const recalc = useCallback(() => {
    if (isControlledCount) return;
    const container = containerRef.current;
    const measureRow = measureRef.current;
    if (!container || !measureRow) return;

    const availableWidth = container.clientWidth;
    if (availableWidth <= 0) {
      setMeasuredCount(items.length);
      return;
    }

    const itemNodes = Array.from(
      measureRow.querySelectorAll<HTMLElement>('[data-overflow-probe]')
    );
    const badgeProbe = measureRow.querySelector<HTMLElement>(
      '[data-overflow-badge-probe]'
    );
    const badgeWidth = badgeProbe?.getBoundingClientRect().width ?? 40;

    const widths = itemNodes.map((node) => node.getBoundingClientRect().width);
    const totalAll =
      widths.reduce((sum, w) => sum + w, 0) +
      Math.max(0, widths.length - 1) * gap;

    if (totalAll <= availableWidth) {
      setMeasuredCount(items.length);
      return;
    }

    const orderedIndices =
      collapseFrom === 'start'
        ? widths.map((_, i) => widths.length - 1 - i)
        : widths.map((_, i) => i);

    let used = 0;
    let fit = 0;
    for (const idx of orderedIndices) {
      const nextWidth = widths[idx] + (fit > 0 ? gap : 0);
      if (used + nextWidth + gap + badgeWidth <= availableWidth) {
        used += nextWidth;
        fit += 1;
      } else {
        break;
      }
    }

    setMeasuredCount(fit);
  }, [collapseFrom, gap, isControlledCount, items.length]);

  useIsomorphicLayoutEffect(() => {
    if (isControlledCount) return;
    recalc();

    if (typeof ResizeObserver === 'undefined' || !containerRef.current) {
      return;
    }

    const observer = new ResizeObserver(() => {
      recalc();
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [isControlledCount, recalc]);

  useEffect(() => {
    if (!popoverOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPopoverOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [popoverOpen]);

  const effectiveCount = Math.max(
    0,
    Math.min(items.length, isControlledCount ? visibleCount : measuredCount)
  );

  const visibleItems =
    collapseFrom === 'start'
      ? items.slice(items.length - effectiveCount)
      : items.slice(0, effectiveCount);

  const overflowItems =
    collapseFrom === 'start'
      ? items.slice(0, items.length - effectiveCount)
      : items.slice(effectiveCount);

  const overflowCount = overflowItems.length;

  const resolveKey = (item: T, index: number) =>
    getKey ? getKey(item, index) : index;

  const handleBadgeClick = () => {
    onOverflowClick?.(overflowItems);
    if (showPopover) {
      setPopoverOpen((prev) => !prev);
    }
  };

  return (
    <div
      ref={mergedRef}
      className={cn(
        'win-ui relative flex w-full min-w-0 max-w-full items-center',
        className
      )}
      style={{ gap: `${gap}px`, ...style }}
      {...rest}
    >
      {collapseFrom === 'start' && overflowCount > 0 ? (
        <div className="relative shrink-0">
          {renderOverflow ? (
            renderOverflow(overflowItems, overflowCount)
          ) : (
            <button
              type="button"
              onClick={handleBadgeClick}
              aria-expanded={showPopover ? popoverOpen : undefined}
              aria-controls={showPopover && popoverOpen ? popoverId : undefined}
              aria-label={`Show ${overflowCount} more items`}
              className="inline-flex h-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-card px-2 text-xs font-medium text-foreground shadow-win-xs tabular-nums transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35"
            >
              {overflowLabel(overflowCount)}
            </button>
          )}
          {showPopover && popoverOpen && !renderOverflow ? (
            <div
              id={popoverId}
              role="region"
              aria-label="Overflow items"
              className={cn(
                'win-popover-enter absolute left-0 top-full z-30 mt-2 flex w-max max-w-[min(18rem,calc(100vw-2rem))] flex-wrap gap-1.5 rounded-xl border border-border/85 bg-popover p-2.5 text-popover-foreground shadow-win-popover',
                popoverClassName
              )}
            >
              {overflowItems.map((item, i) => (
                <Fragment key={resolveKey(item, i)}>
                  {renderItem(item, i)}
                </Fragment>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {visibleItems.map((item, i) => {
        const originalIndex = collapseFrom === 'start' ? overflowCount + i : i;
        return (
          <div key={resolveKey(item, originalIndex)} className="shrink-0">
            {renderItem(item, originalIndex)}
          </div>
        );
      })}

      {collapseFrom === 'end' && overflowCount > 0 ? (
        <div className="relative shrink-0">
          {renderOverflow ? (
            renderOverflow(overflowItems, overflowCount)
          ) : (
            <button
              type="button"
              onClick={handleBadgeClick}
              aria-expanded={showPopover ? popoverOpen : undefined}
              aria-controls={showPopover && popoverOpen ? popoverId : undefined}
              aria-label={`Show ${overflowCount} more items`}
              className="inline-flex h-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-card px-2 text-xs font-medium text-foreground shadow-win-xs tabular-nums transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35"
            >
              {overflowLabel(overflowCount)}
            </button>
          )}
          {showPopover && popoverOpen && !renderOverflow ? (
            <div
              id={popoverId}
              role="region"
              aria-label="Overflow items"
              className={cn(
                'win-popover-enter absolute right-0 top-full z-30 mt-2 flex w-max max-w-[min(18rem,calc(100vw-2rem))] flex-wrap gap-1.5 rounded-xl border border-border/85 bg-popover p-2.5 text-popover-foreground shadow-win-popover',
                popoverClassName
              )}
            >
              {overflowItems.map((item, i) => (
                <Fragment key={resolveKey(item, effectiveCount + i)}>
                  {renderItem(item, effectiveCount + i)}
                </Fragment>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {!isControlledCount ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-0 w-0 overflow-hidden"
        >
          <div
            ref={measureRef}
            className="invisible flex w-max items-center"
            style={{ gap: `${gap}px` }}
          >
            {items.map((item, i) => (
              <div
                key={resolveKey(item, i)}
                data-overflow-probe=""
                className="shrink-0"
              >
                {renderItem(item, i)}
              </div>
            ))}
            <span
              data-overflow-badge-probe=""
              className="inline-flex h-6 shrink-0 items-center justify-center rounded-full border px-2 text-xs font-medium tabular-nums"
            >
              {overflowLabel(items.length)}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Responsive horizontal list that collapses overflowing items behind a `+N` badge
 * with an optional Windows Fluent 2 popover revealing hidden entries.
 *
 * @example
 * ```tsx
 * <OverflowList
 *   items={['Design', 'Engineering', 'QA', 'Docs']}
 *   visibleCount={2}
 *   renderItem={(tag) => <Badge>{tag}</Badge>}
 * />
 * ```
 */
const OverflowList = forwardRef(OverflowListInner) as <T>(
  props: OverflowListProps<T> & { ref?: ForwardedRef<HTMLDivElement> }
) => ReactElement | null;

(OverflowList as { displayName?: string }).displayName = 'OverflowList';

export { OverflowList };
export type { OverflowListProps };
