import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';

/**
 * Props for the {@link Collapse} disclosure container.
 */
export interface CollapseProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Controls whether the collapsible content is expanded. */
  in: boolean;
  /**
   * Fades inner content opacity in tandem with the height transition.
   * @default true
   */
  animateOpacity?: boolean;
  /**
   * Custom transition duration in milliseconds. Defaults to the stylesheet's `220ms`.
   */
  transitionDuration?: number;
  /**
   * Keeps content mounted in the DOM when collapsed so CSS grid-rows transitions stay smooth.
   * When `false`, children unmount after the closing transition completes.
   * @default true
   */
  keepMounted?: boolean;
  /** Content revealed when expanded. */
  children?: React.ReactNode;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Smooth Windows Fluent 2-style disclosure container powered by CSS `grid-template-rows`
 * (`.win-ui-collapse` / `.win-ui-collapse-inner`). Respects `prefers-reduced-motion`
 * and marks collapsed content `inert` and `aria-hidden` so focus never enters hidden nodes.
 *
 * @example
 * ```tsx
 * import { Collapse } from 'win-ui/collapse';
 *
 * <Collapse in={isOpen}>
 *   <p>Additional details revealed smoothly.</p>
 * </Collapse>
 * ```
 */
export const Collapse = React.forwardRef<HTMLDivElement, CollapseProps>(
  (
    {
      in: isOpen,
      animateOpacity = true,
      transitionDuration,
      keepMounted = true,
      className,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const mergedRef = useMergedRef(rootRef, ref);
    const [mounted, setMounted] = useState(keepMounted || isOpen);

    if (isOpen && !mounted) {
      setMounted(true);
    }

    useEffect(() => {
      const inner = innerRef.current;
      if (!inner) return;
      if (isOpen) {
        inner.removeAttribute('inert');
      } else {
        inner.setAttribute('inert', '');
      }
    }, [isOpen, mounted]);

    useEffect(() => {
      if (keepMounted || isOpen) return;
      const delay = prefersReducedMotion() ? 0 : (transitionDuration ?? 220);
      const timer = window.setTimeout(() => {
        setMounted(false);
      }, delay);
      return () => window.clearTimeout(timer);
    }, [isOpen, keepMounted, transitionDuration]);

    if (!keepMounted && !isOpen && !mounted) {
      return null;
    }

    const durationStyle =
      transitionDuration !== undefined
        ? { transitionDuration: `${transitionDuration}ms` }
        : undefined;

    return (
      <div
        ref={mergedRef}
        data-open={isOpen ? 'true' : 'false'}
        aria-hidden={!isOpen}
        style={{ ...durationStyle, ...style }}
        className={cn(
          'win-ui',
          'win-ui-collapse motion-reduce:transition-none',
          className
        )}
        {...rest}
      >
        <div
          ref={innerRef}
          style={animateOpacity ? durationStyle : undefined}
          className={cn(
            'win-ui-collapse-inner',
            animateOpacity &&
              'transition-opacity duration-[220ms] ease-out motion-reduce:transition-none',
            animateOpacity && (isOpen ? 'opacity-100' : 'opacity-0')
          )}
        >
          {children}
        </div>
      </div>
    );
  }
);

Collapse.displayName = 'Collapse';
