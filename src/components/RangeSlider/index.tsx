import {
  forwardRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';

type RangeTuple = [number, number];

interface RangeSliderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** Controlled `[min, max]` tuple. */
  value?: RangeTuple;
  /** Uncontrolled initial tuple. @default [25, 75] */
  defaultValue?: RangeTuple;
  /** Change callback emitting `[min, max]`. */
  onChange?: (value: RangeTuple) => void;
  /** Lower bound. @default 0 */
  min?: number;
  /** Upper bound. @default 100 */
  max?: number;
  /** Step increment. @default 1 */
  step?: number;
  /** Minimum allowed gap between thumbs. @default 0 */
  minRange?: number;
  /** Disable both thumbs. @default false */
  disabled?: boolean;
  /** Optional label above track. */
  label?: ReactNode;
  /** Show formatted range values beside label. @default false */
  showValue?: boolean;
  /** Custom value formatter. */
  formatValue?: (value: number) => string;
}

/**
 * Dual-thumb RangeSlider backed by two accessible native `<input type="range">` controls
 * with active span fill, minRange enforcement, and keyboard support.
 */
const RangeSlider = forwardRef<HTMLDivElement, RangeSliderProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = [25, 75],
      onChange,
      min = 0,
      max = 100,
      step = 1,
      minRange = 0,
      disabled = false,
      label,
      showValue = false,
      formatValue = (v) => String(v),
      ...rest
    },
    ref
  ) => {
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState<RangeTuple>(defaultValue);
    const [low, high] = isControlled ? valueProp : internalVal;
    const span = Math.max(1e-6, max - min);
    const leftPct = ((low - min) / span) * 100;
    const rightPct = ((high - min) / span) * 100;

    const update = (next: RangeTuple) => {
      if (!isControlled) setInternalVal(next);
      onChange?.(next);
    };

    return (
      <div
        ref={ref}
        className={cn(
          'win-ui',
          'w-full min-w-0 space-y-2',
          disabled && 'opacity-50',
          className
        )}
        {...rest}
      >
        {label || showValue ? (
          <div className="flex items-center justify-between gap-2">
            {label ? (
              <span className="text-foreground text-[13px] font-medium">
                {label}
              </span>
            ) : (
              <span />
            )}
            {showValue ? (
              <span className="text-muted-foreground font-mono text-xs font-medium tabular-nums">
                {formatValue(low)} – {formatValue(high)}
              </span>
            ) : null}
          </div>
        ) : null}
        <div className="relative flex h-6 items-center">
          <div
            aria-hidden="true"
            className="bg-muted pointer-events-none absolute inset-x-0 h-1.5 rounded-full"
          />
          <div
            aria-hidden="true"
            style={{ left: `${leftPct}%`, right: `${100 - rightPct}%` }}
            className="bg-primary pointer-events-none absolute h-1.5 rounded-full"
          />
          <input
            type="range"
            data-bare-track="true"
            aria-label="Minimum value"
            min={min}
            max={max}
            step={step}
            value={low}
            disabled={disabled}
            onChange={(event) => {
              const nextLow = Math.min(
                Number(event.target.value),
                high - minRange
              );
              update([nextLow, high]);
            }}
            className="win-ui-slider pointer-events-none absolute inset-0 z-10 h-full w-full bg-transparent opacity-95 [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent"
          />
          <input
            type="range"
            data-bare-track="true"
            aria-label="Maximum value"
            min={min}
            max={max}
            step={step}
            value={high}
            disabled={disabled}
            onChange={(event) => {
              const nextHigh = Math.max(
                Number(event.target.value),
                low + minRange
              );
              update([low, nextHigh]);
            }}
            className="win-ui-slider pointer-events-none absolute inset-0 z-20 h-full w-full bg-transparent opacity-95 [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent"
          />
        </div>
      </div>
    );
  }
);

RangeSlider.displayName = 'RangeSlider';

export { RangeSlider };
export type { RangeSliderProps, RangeTuple };
