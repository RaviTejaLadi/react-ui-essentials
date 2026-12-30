import {
  forwardRef,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { FileUp, X } from 'lucide-react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { useMergedRef } from '@/hooks/useMergedRef';
import { Label } from '@/components/Label';

interface FileInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'value' | 'onChange' | 'multiple'
> {
  /** Enable multiple file selection. @default false */
  multiple?: boolean;
  /** Controlled file value (single File, File[], or null). */
  value?: File | File[] | null;
  /** Callback invoked on selection or clear. */
  onChange?: (files: File | File[] | null) => void;
  /** Placeholder text when no file is selected. @default 'Choose file…' */
  placeholder?: string;
  /** Show clear button when files are selected. @default true */
  clearable?: boolean;
  /** Optional field label. */
  label?: ReactNode;
  /** Optional helper description. */
  description?: ReactNode;
  /** Optional error text. */
  error?: ReactNode;
  /** Size preset. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Outer wrapper class. */
  fieldClassName?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-7 px-2.5 text-xs',
  md: 'h-8 px-3 text-[13px]',
  lg: 'h-9 px-3.5 text-sm',
};

/**
 * Accessible macOS file-picker input wrapping a native `<input type="file">` with
 * file name summary, clear action, label, description, and error support.
 */
const FileInput = forwardRef<HTMLInputElement, FileInputProps>(
  (
    {
      id,
      className,
      fieldClassName,
      multiple = false,
      value: valueProp,
      onChange,
      placeholder = 'Choose file…',
      clearable = true,
      label,
      description,
      error,
      required,
      disabled = false,
      size = 'md',
      accept,
      'aria-describedby': ariaDescribedByProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-file-input');
    const inputId = id ?? autoId;
    const innerRef = useRef<HTMLInputElement | null>(null);
    const mergedRef = useMergedRef(innerRef, ref);
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState<File | File[] | null>(null);

    const current = isControlled ? valueProp : internalVal;
    const files = !current ? [] : Array.isArray(current) ? current : [current];
    const summary =
      files.length === 0
        ? ''
        : files.length === 1
          ? files[0].name
          : `${files.length} files selected`;

    const descId = description ? `${inputId}-desc` : undefined;
    const errId = error ? `${inputId}-err` : undefined;
    const describedBy =
      [ariaDescribedByProp, descId, errId].filter(Boolean).join(' ') ||
      undefined;

    const handleClear = (event: React.MouseEvent) => {
      event.stopPropagation();
      if (innerRef.current) innerRef.current.value = '';
      if (!isControlled) setInternalVal(null);
      onChange?.(null);
    };

    return (
      <div
        className={cn('win-ui', 'w-full min-w-0 space-y-1.5', fieldClassName)}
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
            'border-input bg-card text-foreground shadow-win-xs relative flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-[7px] border transition-[border-color,box-shadow] focus-within:border-primary focus-within:ring-ring/25 focus-within:ring-[3px]',
            error &&
              'border-danger focus-within:border-danger focus-within:ring-danger/25',
            disabled && 'cursor-not-allowed opacity-45',
            SIZE_CLASSES[size],
            className
          )}
          onClick={() => {
            if (!disabled) innerRef.current?.click();
          }}
        >
          <input
            ref={mergedRef}
            id={inputId}
            type="file"
            multiple={multiple}
            accept={accept}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={describedBy}
            onChange={(event) => {
              const list = event.target.files;
              const next: File | File[] | null =
                !list || list.length === 0
                  ? null
                  : multiple
                    ? Array.from(list)
                    : list[0];
              if (!isControlled) setInternalVal(next);
              onChange?.(next);
            }}
            className="win-ui-sr-only"
            {...rest}
          />
          <FileUp
            className="text-muted-foreground size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span
            className={cn(
              'min-w-0 flex-1 truncate',
              summary ? 'text-foreground' : 'text-muted-foreground'
            )}
          >
            {summary || placeholder}
          </span>
          {clearable && files.length > 0 && !disabled ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear selected files"
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full"
            >
              <X className="size-3" aria-hidden="true" />
            </button>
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

FileInput.displayName = 'FileInput';

export { FileInput };
export type { FileInputProps };
