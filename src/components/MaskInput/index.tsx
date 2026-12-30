import { forwardRef, useState, type ReactNode } from 'react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Input, type InputProps } from '@/components/Input';
import { Label } from '@/components/Label';

interface MaskInputProps extends Omit<
  InputProps,
  'value' | 'defaultValue' | 'onChange'
> {
  /** Pattern mask using `9` (digit), `a` (letter), `*` (alphanumeric). Example: `(999) 999-9999` */
  mask: string;
  /** Controlled masked string. */
  value?: string;
  /** Uncontrolled initial string. */
  defaultValue?: string;
  /** Emits formatted masked value and raw unmasked characters. */
  onChange?: (masked: string, raw: string) => void;
  /** Field label. */
  label?: ReactNode;
  /** Helper description. */
  description?: ReactNode;
  /** Validation error text. */
  error?: ReactNode;
  /** Outer wrapper class. */
  fieldClassName?: string;
}

function applyMask(
  input: string,
  mask: string
): { masked: string; raw: string } {
  const chars = input.replace(/[^a-zA-Z0-9]/g, '');
  let masked = '';
  let raw = '';
  let ci = 0;

  for (let mi = 0; mi < mask.length && ci < chars.length; mi++) {
    const token = mask[mi];
    if (token === '9' || token === 'a' || token === '*') {
      let matched = '';
      while (ci < chars.length) {
        const ch = chars[ci++];
        const ok =
          (token === '9' && /\d/.test(ch)) ||
          (token === 'a' && /[a-zA-Z]/.test(ch)) ||
          token === '*';
        if (ok) {
          matched = ch;
          break;
        }
      }
      if (!matched) break;
      masked += matched;
      raw += matched;
    } else {
      masked += token;
    }
  }
  return { masked, raw };
}

/**
 * Pattern-masked text input supporting digit (`9`), letter (`a`), and alphanumeric (`*`) tokens.
 */
const MaskInput = forwardRef<HTMLInputElement, MaskInputProps>(
  (
    {
      id,
      mask,
      value: valueProp,
      defaultValue = '',
      onChange,
      label,
      description,
      error,
      required,
      disabled,
      invalid,
      size = 'md',
      placeholder,
      fieldClassName,
      'aria-describedby': ariaDescribedByProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-mask-input');
    const inputId = id ?? autoId;
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(
      () => applyMask(defaultValue, mask).masked
    );
    const current = isControlled
      ? applyMask(valueProp, mask).masked
      : internalVal;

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
        <Input
          ref={ref}
          id={inputId}
          size={size}
          required={required}
          disabled={disabled}
          invalid={Boolean(invalid || error)}
          placeholder={placeholder ?? mask.replace(/[9a*]/g, '_')}
          value={current}
          className="font-mono tabular-nums"
          onChange={(event) => {
            const { masked, raw } = applyMask(event.target.value, mask);
            if (!isControlled) setInternalVal(masked);
            onChange?.(masked, raw);
          }}
          aria-describedby={describedBy}
          {...rest}
        />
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

MaskInput.displayName = 'MaskInput';

export { MaskInput };
export type { MaskInputProps };
