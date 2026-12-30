import {
  forwardRef,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { useMergedRef } from '@/hooks/useMergedRef';
import { Label } from '@/components/Label';

interface PinInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'value' | 'defaultValue' | 'onChange' | 'maxLength'
> {
  /** Number of visual PIN/OTP slots. @default 6 */
  length?: number;
  /** Controlled PIN string. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  /** Emits the updated PIN string on every edit. */
  onChange?: (value: string) => void;
  /** Fired once all slots are filled. */
  onComplete?: (value: string) => void;
  /** Character class accepted. @default 'number' */
  type?: 'number' | 'alphanumeric';
  /** Mask entered characters with dots. @default false */
  mask?: boolean;
  /** Optional field label. */
  label?: ReactNode;
  /** Optional helper description. */
  description?: ReactNode;
  /** Optional error message. */
  error?: ReactNode;
  /** Slot size preset. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Outer wrapper class. */
  fieldClassName?: string;
}

const SLOT_SIZE: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'size-8 text-sm',
  md: 'size-10 text-base',
  lg: 'size-12 text-lg',
};

/**
 * Accessible OTP/PIN input built on a **single native `<input>`** with `autoComplete="one-time-code"`
 * and visually styled segmented slots — ensuring seamless SMS autofill, paste, screen readers, and backspace.
 */
const PinInput = forwardRef<HTMLInputElement, PinInputProps>(
  (
    {
      id,
      className,
      fieldClassName,
      length = 6,
      value: valueProp,
      defaultValue = '',
      onChange,
      onComplete,
      type = 'number',
      mask = false,
      label,
      description,
      error,
      required,
      disabled = false,
      size = 'md',
      autoComplete = 'one-time-code',
      'aria-describedby': ariaDescribedByProp,
      'aria-label': ariaLabelProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-pin-input');
    const inputId = id ?? autoId;
    const innerRef = useRef<HTMLInputElement | null>(null);
    const mergedRef = useMergedRef(innerRef, ref);
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const [focused, setFocused] = useState(false);

    const raw = isControlled ? valueProp : internalVal;
    const sanitize = (input: string) =>
      (type === 'number'
        ? input.replace(/\D/g, '')
        : input.replace(/[^a-zA-Z0-9]/g, '')
      ).slice(0, length);

    const current = sanitize(raw);
    const activeIndex = Math.min(current.length, length - 1);
    const descId = description ? `${inputId}-desc` : undefined;
    const errId = error ? `${inputId}-err` : undefined;
    const describedBy =
      [ariaDescribedByProp, descId, errId].filter(Boolean).join(' ') ||
      undefined;

    return (
      <div
        className={cn(
          'win-ui',
          'inline-flex flex-col space-y-1.5',
          fieldClassName
        )}
      >
        {label ? (
          <Label
            htmlFor={inputId}
            size={size}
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
        <div
          className={cn(
            'relative inline-flex max-w-full flex-wrap items-center gap-2',
            disabled && 'opacity-45',
            className
          )}
          onClick={() => innerRef.current?.focus()}
        >
          <input
            ref={mergedRef}
            id={inputId}
            type="text"
            inputMode={type === 'number' ? 'numeric' : 'text'}
            autoComplete={autoComplete}
            maxLength={length}
            required={required}
            disabled={disabled}
            value={current}
            aria-label={
              ariaLabelProp ??
              (label ? undefined : `${length}-digit verification code`)
            }
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={describedBy}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(event) => {
              const next = sanitize(event.target.value);
              if (!isControlled) setInternalVal(next);
              onChange?.(next);
              if (next.length === length) onComplete?.(next);
            }}
            className="win-ui-inline-input absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
            {...rest}
          />
          {Array.from({ length }, (_, index) => {
            const char = current[index] ?? '';
            const isActive = focused && !disabled && index === activeIndex;
            return (
              <span
                key={index}
                aria-hidden="true"
                className={cn(
                  'bg-card shadow-win-xs inline-flex items-center justify-center rounded-win-md border font-mono font-semibold tabular-nums transition-all duration-150',
                  SLOT_SIZE[size],
                  error
                    ? 'border-danger text-danger'
                    : isActive
                      ? 'border-primary ring-ring/25 ring-[3px]'
                      : char
                        ? 'border-foreground/30 text-foreground'
                        : 'border-input text-muted-foreground'
                )}
              >
                {char ? (mask ? '•' : char) : ''}
              </span>
            );
          })}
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

PinInput.displayName = 'PinInput';

export { PinInput };
export type { PinInputProps };
