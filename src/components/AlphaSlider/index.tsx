import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils';

interface AlphaSliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'min' | 'max' | 'step' | 'value' | 'defaultValue' | 'onChange'
> {
  /** Base CSS color rendered over transparency checkerboard. @default '#007aff' */
  color?: string;
  /** Controlled alpha value (0–1). */
  value?: number;
  /** Uncontrolled initial alpha. @default 1 */
  defaultValue?: number;
  /** Change callback emitting alpha 0–1. */
  onChange?: (value: number) => void;
}

/**
 * Opacity AlphaSlider (0–1) displaying a checkerboard backdrop beneath a tinted gradient.
 */
const AlphaSlider = forwardRef<HTMLInputElement, AlphaSliderProps>(
  (
    {
      className,
      color = '#007aff',
      value: valueProp,
      defaultValue = 1,
      onChange,
      disabled = false,
      'aria-label': ariaLabel = 'Opacity',
      ...rest
    },
    ref
  ) => {
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const current = isControlled ? valueProp : internalVal;

    return (
      <div
        className={cn(
          'win-ui',
          'relative flex h-5 w-full items-center',
          className
        )}
      >
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              'repeating-conic-gradient(#d1d5db 0% 25%, #ffffff 0% 50%)',
            backgroundSize: '8px 8px',
          }}
          className="border-border/60 pointer-events-none relative h-3.5 w-full overflow-hidden rounded-full border shadow-inner"
        >
          <div
            style={{
              background: `linear-gradient(to right, transparent 0%, ${color} 100%)`,
            }}
            className="absolute inset-0"
          />
        </div>
        <input
          ref={ref}
          type="range"
          data-bare-track="true"
          min={0}
          max={1}
          step={0.01}
          value={current}
          disabled={disabled}
          aria-label={ariaLabel}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (!isControlled) setInternalVal(next);
            onChange?.(next);
          }}
          className="win-ui-slider absolute inset-0 h-full w-full bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent"
          {...rest}
        />
      </div>
    );
  }
);

AlphaSlider.displayName = 'AlphaSlider';

export { AlphaSlider };
export type { AlphaSliderProps };
