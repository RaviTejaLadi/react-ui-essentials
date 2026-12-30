import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
} from 'react';
import { ChevronDown } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const COLLAPSED_MASK = 'linear-gradient(to bottom, #000 52%, transparent 100%)';

interface SpoilerProps extends HTMLAttributes<HTMLDivElement> {
  /** Maximum collapsed content height in pixels. @default 120 */
  maxHeight?: number;
  /** Label shown when collapsed. */
  showLabel: string;
  /** Label shown when expanded. */
  hideLabel: string;
  /** Controlled expanded state. */
  expanded?: boolean;
  /** Initial uncontrolled expanded state. @default false */
  defaultExpanded?: boolean;
  /** Callback fired when expanded state toggles. */
  onExpandedChange?: (expanded: boolean) => void;
}

const Spoiler = forwardRef<HTMLDivElement, SpoilerProps>(
  (
    {
      className,
      children,
      maxHeight = 120,
      showLabel,
      hideLabel,
      expanded,
      defaultExpanded = false,
      onExpandedChange,
      ...rest
    },
    ref
  ) => {
    const contentId = useStableId('win-spoiler');
    const innerRef = useRef<HTMLDivElement | null>(null);
    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
    const [needsToggle, setNeedsToggle] = useState(false);
    const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);
    const isControlled = expanded !== undefined;
    const isExpanded = isControlled ? expanded : internalExpanded;

    const measure = useCallback(() => {
      const node = innerRef.current;
      if (!node) return;
      const height = Math.ceil(node.scrollHeight);
      setMeasuredHeight(height);
      setNeedsToggle(height > maxHeight + 1);
    }, [maxHeight]);

    useIsomorphicLayoutEffect(() => {
      measure();
      const node = innerRef.current;
      if (!node || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => measure());
      observer.observe(node);
      return () => observer.disconnect();
    }, [measure, children]);

    const toggle = () => {
      const next = !isExpanded;
      if (!isControlled) setInternalExpanded(next);
      onExpandedChange?.(next);
    };

    const showMask = !isExpanded && needsToggle;
    const containerStyle: CSSProperties = {
      maxHeight: isExpanded
        ? measuredHeight !== null
          ? `${measuredHeight}px`
          : undefined
        : needsToggle
          ? `${maxHeight}px`
          : undefined,
      ...(showMask
        ? {
            maskImage: COLLAPSED_MASK,
            WebkitMaskImage: COLLAPSED_MASK,
          }
        : undefined),
    };

    return (
      <div
        ref={ref}
        className={cn('win-ui', 'w-full min-w-0', className)}
        {...rest}
      >
        <div
          id={contentId}
          style={containerStyle}
          className="relative overflow-hidden transition-[max-height] duration-200 ease-out motion-reduce:transition-none"
        >
          <div ref={innerRef} className="flow-root">
            {children}
          </div>
        </div>
        {needsToggle ? (
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={contentId}
            onClick={toggle}
            className="text-primary hover:underline mt-2 inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent p-0 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
          >
            <span>{isExpanded ? hideLabel : showLabel}</span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'size-3.5 transition-transform duration-150',
                isExpanded && 'rotate-180'
              )}
            />
          </button>
        ) : null}
      </div>
    );
  }
);

Spoiler.displayName = 'Spoiler';

export { Spoiler };
export type { SpoilerProps };
