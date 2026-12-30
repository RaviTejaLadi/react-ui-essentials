import { forwardRef, useState, type ReactNode } from 'react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Input, type InputProps } from '@/components/Input';
import { Label } from '@/components/Label';

interface PasswordInputProps extends Omit<InputProps, 'type'> {
  /** Field label rendered above the input. */
  label?: ReactNode;
  /** Helper text rendered below the label. */
  description?: ReactNode;
  /** Validation error message; marks the control invalid when set. */
  error?: ReactNode;
  /** Displays a live 4-segment strength meter below the input. @default false */
  withStrengthMeter?: boolean;
  /** Custom strength score calculator returning 0..4. */
  getStrength?: (value: string) => number;
  /** Extra classes applied to the outer field wrapper. */
  fieldClassName?: string;
}

const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_COLORS = [
  'bg-danger',
  'bg-danger',
  'bg-warning',
  'bg-primary',
  'bg-success',
];

function defaultGetStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 14) score += 1;
  return score;
}

/**
 * Labeled password field with built-in accessible visibility toggle and optional
 * 4-segment strength indicator.
 */
const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      id,
      label,
      description,
      error,
      required,
      disabled,
      invalid,
      size = 'md',
      withStrengthMeter = false,
      getStrength = defaultGetStrength,
      fieldClassName,
      value,
      defaultValue,
      onChange,
      'aria-describedby': ariaDescribedByProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-password-input');
    const inputId = id ?? autoId;
    const isControlled = value !== undefined;
    const [uncontrolledVal, setUncontrolledVal] = useState(
      defaultValue !== undefined ? String(defaultValue) : ''
    );
    const currentValue = isControlled ? String(value ?? '') : uncontrolledVal;
    const score = Math.max(0, Math.min(4, getStrength(currentValue)));
    const descId = description ? `${inputId}-desc` : undefined;
    const errId = error ? `${inputId}-err` : undefined;
    const meterId =
      withStrengthMeter && currentValue.length > 0
        ? `${inputId}-strength`
        : undefined;
    const describedBy =
      [ariaDescribedByProp, descId, errId, meterId].filter(Boolean).join(' ') ||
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
        <Input
          ref={ref}
          id={inputId}
          type="password"
          size={size}
          required={required}
          disabled={disabled}
          invalid={Boolean(invalid || error)}
          value={value}
          defaultValue={defaultValue}
          onChange={(e) => {
            if (!isControlled) setUncontrolledVal(e.target.value);
            onChange?.(e);
          }}
          showPasswordToggle
          aria-describedby={describedBy}
          {...rest}
        />
        {withStrengthMeter && currentValue.length > 0 ? (
          <div id={meterId} className="space-y-1" aria-live="polite">
            <div className="grid grid-cols-4 gap-1" aria-hidden="true">
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className={cn(
                    'h-1 rounded-full transition-colors duration-200',
                    score >= segment ? STRENGTH_COLORS[score] : 'bg-muted'
                  )}
                />
              ))}
            </div>
            <p className="text-muted-foreground text-[11px] font-medium">
              Strength: {STRENGTH_LABELS[score]}
            </p>
          </div>
        ) : null}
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

PasswordInput.displayName = 'PasswordInput';

export { PasswordInput };
export type { PasswordInputProps };
