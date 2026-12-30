import { forwardRef, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Label } from '@/components/Label';
import { Pill } from '@/internal/Pill';
import { PillsInput } from '@/internal/PillsInput';

interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface MultiSelectProps {
  /** Selectable options. */
  data: Array<string | MultiSelectOption>;
  /** Controlled selected values. */
  value?: string[];
  /** Uncontrolled initial selected values. */
  defaultValue?: string[];
  /** Change callback. */
  onChange?: (values: string[]) => void;
  /** Enable live search filtering. @default true */
  searchable?: boolean;
  /** Input placeholder when empty. @default 'Select options…' */
  placeholder?: string;
  /** Maximum selectable values. */
  maxValues?: number;
  /** Field label. */
  label?: ReactNode;
  /** Helper description. */
  description?: ReactNode;
  /** Error message. */
  error?: ReactNode;
  /** Required indicator. */
  required?: boolean;
  /** Disabled state. @default false */
  disabled?: boolean;
  /** Size preset. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Extra classes for outer wrapper. */
  className?: string;
}

/**
 * Searchable multi-select combobox built on {@link PillsInput} and {@link Pill}, supporting
 * keyboard backspace removal, maxValues limits, and accessible listbox selection.
 */
const MultiSelect = forwardRef<HTMLDivElement, MultiSelectProps>(
  (
    {
      data,
      value: valueProp,
      defaultValue = [],
      onChange,
      searchable = true,
      placeholder = 'Select options…',
      maxValues,
      label,
      description,
      error,
      required,
      disabled = false,
      size = 'md',
      className,
    },
    ref
  ) => {
    const inputId = useStableId('win-multiselect');
    const listId = `${inputId}-listbox`;
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState<string[]>(defaultValue);
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);

    const options: MultiSelectOption[] = useMemo(
      () =>
        data.map((item) =>
          typeof item === 'string' ? { value: item, label: item } : item
        ),
      [data]
    );
    const selected = isControlled ? valueProp : internalVal;

    const filtered = useMemo(() => {
      const q = search.trim().toLowerCase();
      return q
        ? options.filter((o) => o.label.toLowerCase().includes(q))
        : options;
    }, [options, search]);

    const commit = (next: string[]) => {
      if (!isControlled) setInternalVal(next);
      onChange?.(next);
    };

    const toggle = (val: string) => {
      if (selected.includes(val)) {
        commit(selected.filter((v) => v !== val));
      } else if (!maxValues || selected.length < maxValues) {
        commit([...selected, val]);
        setSearch('');
      }
    };

    const labelFor = (val: string) =>
      options.find((o) => o.value === val)?.label ?? val;

    return (
      <div
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn(
          'win-ui',
          'relative w-full min-w-0 space-y-1.5',
          className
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
          <p className="text-muted-foreground text-xs leading-snug">
            {description}
          </p>
        ) : null}
        <PillsInput
          size={size}
          disabled={disabled}
          invalid={Boolean(error)}
          rightElement={
            <ChevronDown
              className="text-muted-foreground size-3.5"
              aria-hidden="true"
            />
          }
          onClick={() => {
            if (!disabled) setOpen(true);
          }}
        >
          {selected.map((val) => (
            <Pill
              key={val}
              size={size === 'lg' ? 'md' : 'xs'}
              withRemoveButton={!disabled}
              removeButtonLabel={`Remove ${labelFor(val)}`}
              onRemove={() => commit(selected.filter((v) => v !== val))}
            >
              {labelFor(val)}
            </Pill>
          ))}
          <PillsInput.Field
            id={inputId}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            readOnly={!searchable}
            value={search}
            placeholder={selected.length === 0 ? placeholder : ''}
            onFocus={() => setOpen(true)}
            onBlur={() => window.setTimeout(() => setOpen(false), 120)}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              if (
                e.key === 'Backspace' &&
                search === '' &&
                selected.length > 0
              ) {
                commit(selected.slice(0, -1));
              } else if (e.key === 'Escape') {
                setOpen(false);
              }
            }}
          />
        </PillsInput>

        {open && !disabled ? (
          <ul
            id={listId}
            role="listbox"
            aria-multiselectable="true"
            className="win-popover-enter border-border/90 bg-popover/95 text-popover-foreground shadow-win-lg absolute top-[calc(100%+4px)] left-0 z-50 max-h-56 w-full overflow-y-auto rounded-win-md border p-1 backdrop-blur-xl"
          >
            {filtered.length === 0 ? (
              <li className="text-muted-foreground px-2.5 py-2 text-center text-xs">
                No matching options
              </li>
            ) : (
              filtered.map((opt) => {
                const isSelected = selected.includes(opt.value);
                const limitReached =
                  Boolean(maxValues) &&
                  selected.length >= (maxValues ?? 0) &&
                  !isSelected;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={opt.disabled || limitReached || undefined}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (!opt.disabled && !limitReached) toggle(opt.value);
                    }}
                    className={cn(
                      'flex cursor-pointer items-center justify-between gap-2 rounded-win-sm px-2.5 py-1.5 text-[13px] transition-colors',
                      isSelected
                        ? 'bg-primary-soft text-primary-soft-foreground font-medium'
                        : 'text-popover-foreground hover:bg-muted',
                      (opt.disabled || limitReached) &&
                        'cursor-not-allowed opacity-45'
                    )}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected ? (
                      <Check className="size-3.5 shrink-0" aria-hidden="true" />
                    ) : null}
                  </li>
                );
              })
            )}
          </ul>
        ) : null}

        {error ? (
          <p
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

MultiSelect.displayName = 'MultiSelect';

export { MultiSelect };
export type { MultiSelectProps, MultiSelectOption };
