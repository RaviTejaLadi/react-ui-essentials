import {
  forwardRef,
  useState,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { Braces, CheckCircle2, AlertCircle } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Label } from '@/components/Label';

interface JsonInputProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'value' | 'defaultValue' | 'onChange'
> {
  /** Controlled JSON text. */
  value?: string;
  /** Uncontrolled initial JSON text. */
  defaultValue?: string;
  /** Emits text updates. */
  onChange?: (value: string) => void;
  /** Allow empty text as valid. @default true */
  allowEmpty?: boolean;
  /** Enable one-click Format JSON button. @default true */
  formatOnBlur?: boolean;
  /** Label shown above editor. */
  label?: ReactNode;
  /** Helper description. */
  description?: ReactNode;
  /** External validation error. */
  error?: ReactNode;
  /** Wrapper class name. */
  fieldClassName?: string;
}

function validateJson(text: string, allowEmpty: boolean): string | null {
  if (text.trim() === '') return allowEmpty ? null : 'JSON value is required';
  try {
    JSON.parse(text);
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : 'Invalid JSON';
  }
}

/**
 * Monospaced JSON editor textarea with live syntax validation, accessible status reporting,
 * and one-click pretty formatting.
 */
const JsonInput = forwardRef<HTMLTextAreaElement, JsonInputProps>(
  (
    {
      id,
      className,
      fieldClassName,
      value: valueProp,
      defaultValue = '',
      onChange,
      allowEmpty = true,
      formatOnBlur = false,
      label,
      description,
      error: externalError,
      required,
      disabled,
      rows = 6,
      placeholder = '{\n  "name": "React UI Essentials"\n}',
      onBlur,
      'aria-describedby': ariaDescribedByProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-json-input');
    const inputId = id ?? autoId;
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const current = isControlled ? valueProp : internalVal;

    const parseError = validateJson(current, allowEmpty);
    const displayedError = externalError ?? parseError;
    const isValid = !displayedError && current.trim() !== '';

    const formatJson = () => {
      try {
        const parsed = JSON.parse(current);
        const formatted = JSON.stringify(parsed, null, 2);
        if (!isControlled) setInternalVal(formatted);
        onChange?.(formatted);
      } catch {
        // leave text untouched when invalid
      }
    };

    const descId = description ? `${inputId}-desc` : undefined;
    const errId = displayedError ? `${inputId}-err` : undefined;
    const describedBy =
      [ariaDescribedByProp, descId, errId].filter(Boolean).join(' ') ||
      undefined;

    return (
      <div
        className={cn('win-ui', 'w-full min-w-0 space-y-1.5', fieldClassName)}
      >
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <Label htmlFor={inputId} required={required} disabled={disabled}>
              {label}
            </Label>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            {isValid ? (
              <span className="text-success inline-flex items-center gap-1 text-[11px] font-medium">
                <CheckCircle2 className="size-3" aria-hidden="true" />
                Valid JSON
              </span>
            ) : null}
            <button
              type="button"
              disabled={
                disabled || Boolean(parseError) || current.trim() === ''
              }
              onClick={formatJson}
              className="border-border bg-card text-foreground hover:bg-muted inline-flex h-6 cursor-pointer items-center gap-1 rounded-win-sm border px-2 text-[11px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-40"
            >
              <Braces className="size-3" aria-hidden="true" />
              Format
            </button>
          </div>
        </div>
        {description ? (
          <p id={descId} className="text-muted-foreground text-xs leading-snug">
            {description}
          </p>
        ) : null}
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          spellCheck={false}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          value={current}
          aria-invalid={Boolean(displayedError) || undefined}
          aria-describedby={describedBy}
          onChange={(event) => {
            const next = event.target.value;
            if (!isControlled) setInternalVal(next);
            onChange?.(next);
          }}
          onBlur={(event) => {
            if (formatOnBlur && !parseError && current.trim() !== '') {
              formatJson();
            }
            onBlur?.(event);
          }}
          className={cn(
            'border-input bg-card text-foreground placeholder:text-muted-foreground shadow-win-xs w-full resize-y rounded-win-md border p-3 font-mono text-[12.5px] leading-relaxed transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-45',
            displayedError
              ? 'border-danger focus-visible:border-danger focus-visible:ring-danger/25'
              : 'focus-visible:border-primary focus-visible:ring-ring/25',
            className
          )}
          {...rest}
        />
        {displayedError ? (
          <p
            id={errId}
            role="alert"
            className="text-danger inline-flex items-center gap-1 text-xs font-medium leading-snug"
          >
            <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
            {displayedError}
          </p>
        ) : null}
      </div>
    );
  }
);

JsonInput.displayName = 'JsonInput';

export { JsonInput };
export type { JsonInputProps };
