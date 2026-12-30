import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils';

interface HueSliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'min' | 'max' | 'value' | 'defaultValue' | 'onChange'
> {
  /** Controlled hue angle in degrees (0–360). */
  value?: number;
  /** Uncontrolled initial hue angle. @default 210 */
  defaultValue?: number;
  /** Change callback emitting hue angle 0–360. */
  onChange?: (value: number) => void;
}

/**
 * Rainbow spectrum HueSlider (0–360°) backed by native `<input type="range">`.
 */
const HueSlider = forwardRef<HTMLInputElement, HueSliderProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = 210,
      onChange,
      disabled = false,
      style,
      'aria-label': ariaLabel = 'Hue',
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
            background:
              'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
          }}
          className="border-border/60 pointer-events-none h-3.5 w-full rounded-full border shadow-inner"
        />
        <input
          ref={ref}
          type="range"
          data-bare-track="true"
          min={0}
          max={360}
          step={1}
          value={current}
          disabled={disabled}
          aria-label={ariaLabel}
          onChange={(event) => {
            const next = Number(event.target.value);
            if (!isControlled) setInternalVal(next);
            onChange?.(next);
          }}
          style={{ ...style }}
          className="win-ui-slider absolute inset-0 h-full w-full bg-transparent [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent"
          {...rest}
        />
      </div>
    );
  }
);

HueSlider.displayName = 'HueSlider';

export { HueSlider };
export type { HueSliderProps };
