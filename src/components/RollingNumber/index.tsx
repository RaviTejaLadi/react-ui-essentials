import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
} from 'react';
import { cn } from '@/utils';

interface RollingNumberProps extends HTMLAttributes<HTMLSpanElement> {
  /** Target numeric value. */
  value: number;
  /** Transition duration in milliseconds. @default 600 */
  duration?: number;
  /** Optional custom formatter. */
  format?: (value: number) => string;
  /** Decimal digits shown during interpolation. @default 0 */
  decimals?: number;
}

const RollingNumber = forwardRef<HTMLSpanElement, RollingNumberProps>(
  (
    { className, value, duration = 600, format, decimals = 0, ...rest },
    ref
  ) => {
    const [display, setDisplay] = useState(value);
    const prevRef = useRef(value);

    useEffect(() => {
      const start = prevRef.current;
      const end = value;
      prevRef.current = end;

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (
        reduced ||
        duration <= 0 ||
        start === end ||
        typeof requestAnimationFrame === 'undefined'
      ) {
        setDisplay(end);
        return;
      }

      const startTime = performance.now();
      let rafId = 0;

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(start + (end - start) * eased);
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplay(end);
        }
      };

      rafId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(rafId);
    }, [value, duration]);

    const rounded = Number(display.toFixed(decimals));
    const text = format
      ? format(rounded)
      : rounded.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });

    return (
      <span
        ref={ref}
        className={cn('win-ui', 'tabular-nums', className)}
        aria-label={format ? format(value) : String(value)}
        {...rest}
      >
        {text}
      </span>
    );
  }
);

RollingNumber.displayName = 'RollingNumber';

export { RollingNumber };
export type { RollingNumberProps };
