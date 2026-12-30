import { forwardRef, useMemo, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Label } from '@/components/Label';
import { Input, type InputProps } from '@/components/Input';

interface AutocompleteProps extends Omit<
  InputProps,
  'value' | 'defaultValue' | 'onChange'
> {
  /** Suggested strings. */
  data: string[];
  /** Controlled text value. */
  value?: string;
  /** Uncontrolled initial text. */
  defaultValue?: string;
  /** Value change callback. */
  onChange?: (value: string) => void;
  /** Fired when a suggestion is selected. */
  onOptionSubmit?: (value: string) => void;
  /** Maximum suggestions rendered. @default 8 */
  limit?: number;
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
 * Accessible Autocomplete combobox input with live filtering, Arrow/Enter/Escape
 * keyboard navigation, and Windows Fluent 2 glass suggestion list.
 */
const Autocomplete = forwardRef<HTMLInputElement, AutocompleteProps>(
  (
    {
      id,
      data,
      value: valueProp,
      defaultValue = '',
      onChange,
      onOptionSubmit,
      limit = 8,
      label,
      description,
      error,
      required,
      disabled,
      invalid,
      size = 'md',
      placeholder = 'Search…',
      fieldClassName,
      onFocus,
      onBlur,
      onKeyDown,
      'aria-describedby': ariaDescribedByProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-autocomplete');
    const inputId = id ?? autoId;
    const listId = `${inputId}-listbox`;
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const current = isControlled ? valueProp : internalVal;

    const filtered = useMemo(() => {
      const q = current.trim().toLowerCase();
      const matches = q
        ? data.filter((item) => item.toLowerCase().includes(q))
        : data;
      return matches.slice(0, limit);
    }, [data, current, limit]);

    const selectOption = (opt: string) => {
      if (!isControlled) setInternalVal(opt);
      onChange?.(opt);
      onOptionSubmit?.(opt);
      setOpen(false);
      setActiveIndex(-1);
    };

    const descId = description ? `${inputId}-desc` : undefined;
    const errId = error ? `${inputId}-err` : undefined;
    const describedBy =
      [ariaDescribedByProp, descId, errId].filter(Boolean).join(' ') ||
      undefined;

    return (
      <div
        ref={containerRef}
        className={cn(
          'win-ui',
          'relative w-full min-w-0 space-y-1.5',
          fieldClassName
        )}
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
          role="combobox"
          aria-expanded={open && filtered.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            open && activeIndex >= 0
              ? `${listId}-opt-${activeIndex}`
              : undefined
          }
          size={size}
          required={required}
          disabled={disabled}
          invalid={Boolean(invalid || error)}
          placeholder={placeholder}
          value={current}
          aria-describedby={describedBy}
          onFocus={(e) => {
            setOpen(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            window.setTimeout(() => setOpen(false), 120);
            onBlur?.(e);
          }}
          onChange={(e) => {
            const next = e.target.value;
            if (!isControlled) setInternalVal(next);
            onChange?.(next);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.defaultPrevented) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setOpen(true);
              setActiveIndex((i) =>
                filtered.length ? (i + 1) % filtered.length : -1
              );
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setOpen(true);
              setActiveIndex((i) =>
                filtered.length
                  ? (i - 1 + filtered.length) % filtered.length
                  : -1
              );
            } else if (e.key === 'Enter' && open && activeIndex >= 0) {
              e.preventDefault();
              selectOption(filtered[activeIndex]);
            } else if (e.key === 'Escape') {
              setOpen(false);
              setActiveIndex(-1);
            }
          }}
          {...rest}
        />
        {open && filtered.length > 0 ? (
          <ul
            id={listId}
            role="listbox"
            className="win-popover-enter border-border/90 bg-popover/95 text-popover-foreground shadow-win-lg absolute top-[calc(100%+4px)] left-0 z-50 max-h-56 w-full overflow-y-auto rounded-win-md border p-1 backdrop-blur-xl"
          >
            {filtered.map((opt, idx) => (
              <li
                key={opt}
                id={`${listId}-opt-${idx}`}
                role="option"
                aria-selected={idx === activeIndex}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectOption(opt);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                className={cn(
                  'cursor-pointer rounded-win-sm px-2.5 py-1.5 text-[13px] transition-colors',
                  idx === activeIndex
                    ? 'bg-primary text-primary-foreground'
                    : 'text-popover-foreground hover:bg-muted'
                )}
              >
                {opt}
              </li>
            ))}
          </ul>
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

Autocomplete.displayName = 'Autocomplete';

export { Autocomplete };
export type { AutocompleteProps };
