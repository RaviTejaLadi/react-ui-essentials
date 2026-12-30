import { forwardRef, useEffect, useState, type HTMLAttributes } from 'react';
import { cn } from '@/utils';

interface FloatingIndicatorProps extends HTMLAttributes<HTMLDivElement> {
  /** Active target DOM node to highlight. */
  target: HTMLElement | null;
  /** Shared positioned ancestor container containing both indicator and targets. */
  parent: HTMLElement | null;
}

const FloatingIndicator = forwardRef<HTMLDivElement, FloatingIndicatorProps>(
  ({ className, style, target, parent, ...rest }, ref) => {
    const [rect, setRect] = useState<{
      x: number;
      y: number;
      width: number;
      height: number;
    } | null>(null);

    useEffect(() => {
      if (!target || !parent) {
        setRect(null);
        return;
      }

      const measure = () => {
        const parentRect = parent.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        setRect({
          x: targetRect.left - parentRect.left + parent.scrollLeft,
          y: targetRect.top - parentRect.top + parent.scrollTop,
          width: targetRect.width,
          height: targetRect.height,
        });
      };

      measure();
      const ro =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(measure)
          : null;
      ro?.observe(target);
      ro?.observe(parent);
      window.addEventListener('resize', measure);

      return () => {
        ro?.disconnect();
        window.removeEventListener('resize', measure);
      };
    }, [target, parent]);

    if (!rect) return null;

    return (
      <div
        ref={ref}
        aria-hidden="true"
        style={{
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`,
          ...style,
        }}
        className={cn(
          'win-ui',
          'bg-card border-border/70 shadow-win-xs pointer-events-none absolute left-0 top-0 rounded-win-sm border transition-[transform,width,height] duration-200 ease-out motion-reduce:transition-none',
          className
        )}
        {...rest}
      />
    );
  }
);

FloatingIndicator.displayName = 'FloatingIndicator';

export { FloatingIndicator };
export type { FloatingIndicatorProps };
