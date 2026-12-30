import { forwardRef, useState, type HTMLAttributes } from 'react';
import { Star } from "@/internal/icons";
import { cn } from '@/utils';

interface RatingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Controlled rating value. */
  value?: number;
  /** Uncontrolled initial rating. @default 0 */
  defaultValue?: number;
  /** Change callback. */
  onChange?: (value: number) => void;
  /** Total number of stars. @default 5 */
  count?: number;
  /** Allow half-star precision (0.5 steps). @default false */
  fractions?: 1 | 2;
  /** Read-only display mode. @default false */
  readOnly?: boolean;
  /** Icon size preset. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Active star color class or CSS color. @default '#f59e0b' */
  color?: string;
}

const STAR_SIZE: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-6',
};

/**
 * Accessible star Rating control supporting hover preview, half-star fractions,
 * read-only mode, and ArrowLeft/ArrowRight keyboard adjustments.
 */
const Rating = forwardRef<HTMLDivElement, RatingProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = 0,
      onChange,
      count = 5,
      fractions = 1,
      readOnly = false,
      size = 'md',
      color = '#f59e0b',
      'aria-label': ariaLabel = 'Rating',
      ...rest
    },
    ref
  ) => {
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const [hovered, setHovered] = useState<number | null>(null);
    const current = isControlled ? valueProp : internalVal;
    const display = hovered ?? current;
    const step = fractions === 2 ? 0.5 : 1;

    const commit = (next: number) => {
      const clamped = Math.max(0, Math.min(count, next));
      if (!isControlled) setInternalVal(clamped);
      onChange?.(clamped);
    };

    return (
      <div
        ref={ref}
        role={readOnly ? 'img' : 'slider'}
        aria-label={
          readOnly ? `${ariaLabel}: ${current} out of ${count}` : ariaLabel
        }
        aria-valuemin={readOnly ? undefined : 0}
        aria-valuemax={readOnly ? undefined : count}
        aria-valuenow={readOnly ? undefined : current}
        tabIndex={readOnly ? undefined : 0}
        onMouseLeave={() => setHovered(null)}
        onKeyDown={(event) => {
          if (readOnly) return;
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault();
            commit(current + step);
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault();
            commit(current - step);
          } else if (event.key === 'Home') {
            event.preventDefault();
            commit(0);
          } else if (event.key === 'End') {
            event.preventDefault();
            commit(count);
          }
        }}
        className={cn(
          'win-ui',
          'inline-flex items-center gap-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45',
          className
        )}
        {...rest}
      >
        {Array.from({ length: count }, (_, idx) => {
          const starNum = idx + 1;
          const fillPercent = Math.max(0, Math.min(1, display - idx)) * 100;

          return (
            <button
              key={starNum}
              type="button"
              tabIndex={-1}
              disabled={readOnly}
              aria-label={`Rate ${starNum} out of ${count}`}
              onMouseMove={(e) => {
                if (readOnly) return;
                if (fractions === 2) {
                  const box = e.currentTarget.getBoundingClientRect();
                  const isHalf = e.clientX - box.left < box.width / 2;
                  setHovered(idx + (isHalf ? 0.5 : 1));
                } else {
                  setHovered(starNum);
                }
              }}
              onClick={(e) => {
                if (readOnly) return;
                if (fractions === 2) {
                  const box = e.currentTarget.getBoundingClientRect();
                  const isHalf = e.clientX - box.left < box.width / 2;
                  commit(idx + (isHalf ? 0.5 : 1));
                } else {
                  commit(starNum === current ? 0 : starNum);
                }
              }}
              className={cn(
                'relative inline-flex transition-transform',
                readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110'
              )}
            >
              <Star
                className={cn('text-muted-foreground/35', STAR_SIZE[size])}
                aria-hidden="true"
              />
              {fillPercent > 0 ? (
                <span
                  aria-hidden="true"
                  style={{ width: `${fillPercent}%` }}
                  className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden"
                >
                  <Star
                    className={STAR_SIZE[size]}
                    style={{ color, fill: color }}
                  />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  }
);

Rating.displayName = 'Rating';

export { Rating };
export type { RatingProps };
