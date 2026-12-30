import { forwardRef, useState, type ReactNode } from 'react';
import { ChevronDown, Phone } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Label } from '@/components/Label';
import { Input, type InputProps } from '@/components/Input';

interface CountryDialCode {
  code: string;
  dial: string;
  label: string;
}

const DEFAULT_COUNTRIES: CountryDialCode[] = [
  { code: 'US', dial: '+1', label: 'United States (+1)' },
  { code: 'GB', dial: '+44', label: 'United Kingdom (+44)' },
  { code: 'IN', dial: '+91', label: 'India (+91)' },
  { code: 'DE', dial: '+49', label: 'Germany (+49)' },
  { code: 'FR', dial: '+33', label: 'France (+33)' },
  { code: 'JP', dial: '+81', label: 'Japan (+81)' },
  { code: 'AU', dial: '+61', label: 'Australia (+61)' },
  { code: 'SG', dial: '+65', label: 'Singapore (+65)' },
];

interface PhoneInputProps extends Omit<
  InputProps,
  'type' | 'value' | 'defaultValue' | 'onChange'
> {
  /** Controlled full phone string or local number. */
  value?: string;
  /** Uncontrolled initial local number. */
  defaultValue?: string;
  /** Emits local number and selected dial code. */
  onChange?: (value: string, dialCode: string) => void;
  /** Controlled dial code (e.g. `+1`). */
  dialCode?: string;
  /** Default dial code. @default '+1' */
  defaultDialCode?: string;
  /** Available country dial codes. */
  countries?: CountryDialCode[];
  /** Field label. */
  label?: ReactNode;
  /** Helper description. */
  description?: ReactNode;
  /** Error message. */
  error?: ReactNode;
  /** Outer wrapper class. */
  fieldClassName?: string;
}

/**
 * Accessible telephone input combining a native country dial-code selector with `type="tel"`
 * and `autoComplete="tel-national"`.
 */
const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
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
      value: valueProp,
      defaultValue = '',
      onChange,
      dialCode: dialCodeProp,
      defaultDialCode = '+1',
      countries = DEFAULT_COUNTRIES,
      placeholder = '(555) 123-4567',
      fieldClassName,
      'aria-describedby': ariaDescribedByProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-phone-input');
    const inputId = id ?? autoId;
    const isValControlled = valueProp !== undefined;
    const isDialControlled = dialCodeProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const [internalDial, setInternalDial] = useState(defaultDialCode);

    const currentVal = isValControlled ? valueProp : internalVal;
    const currentDial = isDialControlled ? dialCodeProp : internalDial;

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
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap">
          <div className="relative flex shrink-0 items-center">
            <select
              aria-label="Country dial code"
              disabled={disabled}
              value={currentDial}
              onChange={(event) => {
                const nextDial = event.target.value;
                if (!isDialControlled) setInternalDial(nextDial);
                onChange?.(currentVal, nextDial);
              }}
              className={cn(
                'win-ui-select win-input-surface block appearance-none text-foreground cursor-pointer rounded-win-sm pr-7 pl-2.5 font-mono font-medium leading-none tabular-nums disabled:cursor-not-allowed disabled:opacity-45',
                size === 'xs'
                  ? 'h-7 text-xs'
                  : size === 'sm'
                    ? 'h-8 text-[13px]'
                    : size === 'lg'
                      ? 'h-10 text-sm'
                      : size === 'xl'
                        ? 'h-11 text-base'
                        : 'h-9 text-sm'
              )}
            >
              {countries.map((c) => (
                <option key={c.code} value={c.dial}>
                  {c.code} {c.dial}
                </option>
              ))}
            </select>
            <span
              aria-hidden="true"
              className="text-muted-foreground pointer-events-none absolute inset-y-0 right-2 flex items-center"
            >
              <ChevronDown className="size-3.5" />
            </span>
          </div>
          <Input
            ref={ref}
            id={inputId}
            type="tel"
            autoComplete="tel-national"
            size={size}
            required={required}
            disabled={disabled}
            invalid={Boolean(invalid || error)}
            placeholder={placeholder}
            value={currentVal}
            leftElement={<Phone className="size-3.5" />}
            onChange={(event) => {
              const next = event.target.value;
              if (!isValControlled) setInternalVal(next);
              onChange?.(next, currentDial);
            }}
            aria-describedby={describedBy}
            className="min-w-0 flex-1"
            {...rest}
          />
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

PhoneInput.displayName = 'PhoneInput';

export { PhoneInput, DEFAULT_COUNTRIES };
export type { PhoneInputProps, CountryDialCode };
