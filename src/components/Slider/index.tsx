import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';
import { useStableId } from '@/hooks/useStableId';

type SliderSize = 'sm' | 'md' | 'lg';
type SliderVariant = 'primary' | 'success' | 'danger';

/**
 * Props for the {@link Slider} range control.
 */
interface SliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size'
> {
  /**
   * Track and thumb dimension preset.
   * @default 'md'
   */
  size?: SliderSize;
  /**
   * Active track fill color.
   * @default 'primary'
   */
  variant?: SliderVariant;
  /** Optional visible label displayed above the slider. */
  label?: ReactNode;
  /**
   * Displays the formatted current value beside the label.
   * @default false
   */
  showValue?: boolean;
  /** Formatter for the visible value readout and `aria-valuetext`. */
  formatValue?: (value: number) => string;
  /** Convenience callback emitting the numeric slider value. */
  onValueChange?: (value: number) => void;
  /** Extra classes applied to the outer container when `label` or `showValue` is set. */
  wrapperClassName?: string;
}

/**
 * Brand-consistent Windows Fluent 2 range slider backed by native `<input type="range">` with separate
 * WebKit & Firefox track styling, live progress sync, keyboard accessibility, and optional value readout.
 *
 * @example
 * ```tsx
 * import { Slider } from 'win-ui/slider';
 *
 * <Slider
 *   label="Opacity"
 *   min={0}
 *   max={100}
 *   defaultValue={70}
 *   showValue
 *   formatValue={(v) => `${v}%`}
 * />
 * ```
 */
const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      className,
      wrapperClassName,
      id,
      size = 'md',
      variant = 'primary',
      min = 0,
      max = 100,
      step = 1,
      value,
      defaultValue = 50,
      label,
      showValue = false,
      formatValue,
      onChange,
      onValueChange,
      disabled = false,
      style,
      'aria-valuetext': ariaValueTextProp,
      ...rest
    },
    ref
  ) => {
    const innerRef = useRef<HTMLInputElement>(null);
    const mergedRef = useMergedRef(innerRef, ref);
    const autoId = useStableId('win-slider');
    const inputId = id ?? autoId;
    const isControlled = value !== undefined;
    const [internalVal, setInternalVal] = useState<number>(() =>
      Number(defaultValue)
    );

    useEffect(() => {
      if (isControlled) return;
      const form = innerRef.current?.form;
      if (!form) return;
      const onReset = () => setInternalVal(Number(defaultValue));
      form.addEventListener('reset', onReset);
      return () => form.removeEventListener('reset', onReset);
    }, [isControlled, defaultValue]);

    const numericMin = Number(min);
    const numericMax = Number(max);
    const numericVal = isControlled ? Number(value) : internalVal;
    const formatted = formatValue
      ? formatValue(numericVal)
      : String(numericVal);
    const ariaValueText =
      ariaValueTextProp ?? (formatValue ? formatted : undefined);

    const mergedStyle: CSSProperties = {
      ...style,
      '--attr-min': numericMin,
      '--attr-max': numericMax,
      '--control-value': numericVal,
    } as CSSProperties;

    const inputEl = (
      <input
        ref={mergedRef}
        id={inputId}
        type="range"
        data-size={size}
        data-variant={variant}
        min={min}
        max={max}
        step={step}
        value={isControlled ? value : undefined}
        defaultValue={!isControlled ? defaultValue : undefined}
        disabled={disabled}
        aria-valuetext={ariaValueText}
        style={mergedStyle}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (!isControlled) setInternalVal(next);
          onChange?.(event);
          onValueChange?.(next);
        }}
        className={cn('win-ui', 'win-ui-slider', className)}
        {...rest}
      />
    );

    if (!label && !showValue) {
      return inputEl;
    }

    return (
      <div
        className={cn(
          'w-full min-w-0 space-y-1',
          disabled && 'opacity-50',
          wrapperClassName
        )}
      >
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label
              htmlFor={inputId}
              className={cn(
                'font-medium tracking-[-0.01em] text-foreground select-none',
                size === 'sm'
                  ? 'text-xs'
                  : size === 'lg'
                    ? 'text-sm'
                    : 'text-[13px]'
              )}
            >
              {label}
            </label>
          ) : (
            <span />
          )}
          {showValue ? (
            <span
              className="text-muted-foreground font-mono text-xs font-medium tabular-nums"
              aria-hidden="true"
            >
              {formatted}
            </span>
          ) : null}
        </div>
        {inputEl}
      </div>
    );
  }
);

Slider.displayName = 'Slider';

export { Slider };
export type { SliderProps, SliderSize, SliderVariant };
