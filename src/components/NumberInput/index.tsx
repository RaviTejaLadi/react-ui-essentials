import {
  forwardRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { ChevronDown, ChevronUp } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Label } from '@/components/Label';
import { inputVariants } from '@/components/Input';

interface NumberInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'value' | 'defaultValue' | 'onChange' | 'prefix'
> {
  /** Controlled numeric value (or empty string). */
  value?: number | '';
  /** Uncontrolled initial numeric value. */
  defaultValue?: number | '';
  /** Callback invoked with the parsed numeric value or empty string. */
  onChange?: (value: number | '') => void;
  /** Minimum allowed value. */
  min?: number;
  /** Maximum allowed value. */
  max?: number;
  /** Step increment. @default 1 */
  step?: number;
  /** Fixed decimal scale applied on blur/step. */
  decimalScale?: number;
  /** Prefix symbol rendered inside the left side (e.g. `$`). */
  prefix?: ReactNode;
  /** Suffix symbol rendered before stepper controls (e.g. `%`, `kg`). */
  suffix?: ReactNode;
  /** Hide increment/decrement stepper buttons. @default false */
  hideControls?: boolean;
  /** Field label rendered above the control. */
  label?: ReactNode;
  /** Helper text rendered below the label. */
  description?: ReactNode;
  /** Error text; sets invalid styling. */
  error?: ReactNode;
  /** Visual variant matching Input. @default 'default' */
  variant?: 'default' | 'filled' | 'ghost';
  /** Height preset matching Input. @default 'md' */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Invalid state flag. @default false */
  invalid?: boolean;
  /** Outer wrapper class. */
  fieldClassName?: string;
}

function clampAndRound(
  val: number,
  min?: number,
  max?: number,
  decimalScale?: number
): number {
  let next = val;
  if (min !== undefined) next = Math.max(min, next);
  if (max !== undefined) next = Math.min(max, next);
  if (decimalScale !== undefined) {
    const factor = 10 ** Math.max(0, decimalScale);
    next = Math.round(next * factor) / factor;
  } else {
    next = Math.round(next * 1e10) / 1e10;
  }
  return next;
}

/**
 * Accessible Windows Fluent 2 numeric input with stepper controls, ArrowUp/ArrowDown keyboard stepping,
 * min/max clamping, decimal precision, and prefix/suffix adornments.
 */
const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      id,
      className,
      fieldClassName,
      value: valueProp,
      defaultValue = '',
      onChange,
      min,
      max,
      step = 1,
      decimalScale,
      prefix,
      suffix,
      hideControls = false,
      label,
      description,
      error,
      required,
      disabled = false,
      readOnly = false,
      invalid = false,
      variant = 'default',
      size = 'md',
      placeholder,
      onBlur,
      onKeyDown,
      'aria-describedby': ariaDescribedByProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-number-input');
    const inputId = id ?? autoId;
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState<number | ''>(defaultValue);
    const [draft, setDraft] = useState<string>(
      defaultValue === '' ? '' : String(defaultValue)
    );
    const [focused, setFocused] = useState(false);

    const current = isControlled ? valueProp : internalVal;
    const displayed = focused
      ? draft
      : current === ''
        ? ''
        : decimalScale !== undefined
          ? current.toFixed(decimalScale)
          : String(current);

    const commit = (next: number | '') => {
      if (!isControlled) setInternalVal(next);
      setDraft(
        next === ''
          ? ''
          : decimalScale !== undefined
            ? next.toFixed(decimalScale)
            : String(next)
      );
      onChange?.(next);
    };

    const stepBy = (direction: 1 | -1) => {
      if (disabled || readOnly) return;
      const base =
        current === ''
          ? direction === 1
            ? (min ?? 0) - step
            : (max ?? 0) + step
          : current;
      const next = clampAndRound(
        base + direction * step,
        min,
        max,
        decimalScale
      );
      commit(next);
    };

    const descId = description ? `${inputId}-desc` : undefined;
    const errId = error ? `${inputId}-err` : undefined;
    const describedBy =
      [ariaDescribedByProp, descId, errId].filter(Boolean).join(' ') ||
      undefined;

    return (
      <div
        className={cn('win-ui', 'w-full min-w-0 space-y-1.5', fieldClassName)}
      >
        {label ? (
          <Label
            htmlFor={inputId}
            size={size === 'xl' ? 'lg' : size}
            required={required}
            disabled={disabled}
          >
            {label}
          </Label>
        ) : null}
        {description ? (
          <p id={descId} className="text-muted-foreground text-xs leading-snug">
            {description}
          </p>
        ) : null}
        <div className="relative flex w-full min-w-0 items-center">
          {prefix ? (
            <span
              aria-hidden="true"
              className="text-muted-foreground pointer-events-none absolute left-2.5 text-xs font-medium"
            >
              {prefix}
            </span>
          ) : null}
          <input
            ref={ref}
            id={inputId}
            type="text"
            role="spinbutton"
            inputMode="decimal"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={typeof current === 'number' ? current : undefined}
            aria-invalid={Boolean(invalid || error) || undefined}
            aria-describedby={describedBy}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            placeholder={placeholder}
            value={displayed}
            onFocus={() => {
              setFocused(true);
              setDraft(current === '' ? '' : String(current));
            }}
            onChange={(event) => {
              const raw = event.target.value;
              setDraft(raw);
              if (raw.trim() === '' || raw === '-') {
                if (raw.trim() === '') {
                  if (!isControlled) setInternalVal('');
                  onChange?.('');
                }
                return;
              }
              const parsed = Number(raw);
              if (!Number.isNaN(parsed)) {
                if (!isControlled) setInternalVal(parsed);
                onChange?.(parsed);
              }
            }}
            onBlur={(event) => {
              setFocused(false);
              if (draft.trim() === '' || draft === '-') {
                commit('');
              } else {
                const parsed = Number(draft);
                if (!Number.isNaN(parsed)) {
                  commit(clampAndRound(parsed, min, max, decimalScale));
                } else {
                  setDraft(current === '' ? '' : String(current));
                }
              }
              onBlur?.(event);
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.defaultPrevented) return;
              if (event.key === 'ArrowUp') {
                event.preventDefault();
                stepBy(1);
              } else if (event.key === 'ArrowDown') {
                event.preventDefault();
                stepBy(-1);
              }
            }}
            className={cn(
              inputVariants({
                variant,
                inputSize: size,
                invalid: Boolean(invalid || error),
              }),
              'font-mono tabular-nums',
              prefix && 'pl-7',
              !hideControls && suffix
                ? 'pr-14'
                : !hideControls
                  ? 'pr-8'
                  : suffix
                    ? 'pr-8'
                    : '',
              className
            )}
            {...rest}
          />
          {suffix ? (
            <span
              aria-hidden="true"
              className={cn(
                'text-muted-foreground pointer-events-none absolute text-xs font-medium',
                hideControls ? 'right-2.5' : 'right-8'
              )}
            >
              {suffix}
            </span>
          ) : null}
          {!hideControls ? (
            <div className="border-border/75 absolute inset-y-[1px] right-[1px] flex w-6 flex-col overflow-hidden rounded-r-win-sm border-l">
              <button
                type="button"
                tabIndex={-1}
                disabled={
                  disabled ||
                  readOnly ||
                  (max !== undefined &&
                    typeof current === 'number' &&
                    current >= max)
                }
                aria-label="Increment value"
                onClick={() => stepBy(1)}
                className="text-muted-foreground hover:bg-muted hover:text-foreground border-border/60 flex flex-1 cursor-pointer items-center justify-center border-b transition-colors disabled:pointer-events-none disabled:opacity-40"
              >
                <ChevronUp className="size-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                disabled={
                  disabled ||
                  readOnly ||
                  (min !== undefined &&
                    typeof current === 'number' &&
                    current <= min)
                }
                aria-label="Decrement value"
                onClick={() => stepBy(-1)}
                className="text-muted-foreground hover:bg-muted hover:text-foreground flex flex-1 cursor-pointer items-center justify-center transition-colors disabled:pointer-events-none disabled:opacity-40"
              >
                <ChevronDown className="size-3" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
        {error ? (
          <p
            id={errId}
            role="alert"
            className="text-danger text-xs font-medium leading-snug"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

NumberInput.displayName = 'NumberInput';

export { NumberInput };
export type { NumberInputProps };
