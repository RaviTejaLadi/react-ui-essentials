import {
  createContext,
  forwardRef,
  useContext,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { Check } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';

interface ChipGroupContextValue {
  multiple: boolean;
  value: string | string[];
  onToggle: (val: string) => void;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const ChipGroupContext = createContext<ChipGroupContextValue | null>(null);

interface ChipProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'onChange'
> {
  /** Controlled checked state (standalone mode). */
  checked?: boolean;
  /** Uncontrolled default checked state. @default false */
  defaultChecked?: boolean;
  /** Change callback emitting boolean checked state. */
  onChange?: (checked: boolean) => void;
  /** Value used when inside {@link ChipGroup}. */
  value?: string;
  /** Input type when standalone. @default 'checkbox' */
  type?: 'checkbox' | 'radio';
  /** Visual variant. @default 'filled' */
  variant?: 'filled' | 'outline' | 'subtle';
  /** Size preset. @default 'md' */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Optional custom icon when checked. */
  icon?: ReactNode;
}

const CHIP_SIZE: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'h-6 px-2 text-[11px] gap-1',
  sm: 'h-7 px-2.5 text-xs gap-1.5',
  md: 'h-8 px-3 text-[13px] gap-1.5',
  lg: 'h-9 px-3.5 text-sm gap-2',
};

/**
 * Interactive selectable Chip (checkbox/radio pill) supporting standalone usage or
 * single/multi-select {@link ChipGroup}.
 */
const ChipBase = forwardRef<HTMLInputElement, ChipProps>(
  (
    {
      id,
      className,
      children,
      checked: checkedProp,
      defaultChecked = false,
      onChange,
      value,
      type = 'checkbox',
      variant = 'filled',
      size: sizeProp,
      disabled = false,
      icon,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-chip');
    const inputId = id ?? autoId;
    const group = useContext(ChipGroupContext);
    const size = sizeProp ?? group?.size ?? 'md';
    const [internal, setInternal] = useState(defaultChecked);

    const isInGroup = Boolean(group && value !== undefined);
    const checked = isInGroup
      ? group!.multiple
        ? Array.isArray(group!.value) && group!.value.includes(value!)
        : group!.value === value
      : checkedProp !== undefined
        ? checkedProp
        : internal;

    const inputType = isInGroup
      ? group!.multiple
        ? 'checkbox'
        : 'radio'
      : type;

    return (
      <label
        htmlFor={inputId}
        className={cn(
          'win-ui',
          'inline-flex cursor-pointer items-center rounded-full border font-medium whitespace-nowrap transition-all duration-150 select-none',
          'has-[:focus-visible]:ring-ring/35 has-[:focus-visible]:ring-[3px]',
          CHIP_SIZE[size],
          checked
            ? variant === 'outline'
              ? 'border-primary bg-primary-soft text-primary-soft-foreground'
              : 'border-primary bg-primary text-primary-foreground shadow-win-xs'
            : variant === 'subtle'
              ? 'border-transparent bg-muted/65 text-foreground hover:bg-muted'
              : 'border-border bg-card text-foreground hover:bg-muted/60',
          disabled && 'cursor-not-allowed opacity-45',
          className
        )}
      >
        <input
          ref={ref}
          id={inputId}
          type={inputType}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={(event) => {
            if (isInGroup) {
              group!.onToggle(value!);
            } else if (checkedProp === undefined) {
              setInternal(event.target.checked);
            }
            onChange?.(event.target.checked);
          }}
          className="win-ui-sr-only"
          {...rest}
        />
        {checked ? (
          <span
            className="inline-flex shrink-0 items-center"
            aria-hidden="true"
          >
            {icon ?? <Check className="size-3" strokeWidth={2.75} />}
          </span>
        ) : null}
        <span>{children}</span>
      </label>
    );
  }
);

ChipBase.displayName = 'Chip';

interface ChipGroupProps {
  /** Allow multiple selected chips. @default false */
  multiple?: boolean;
  /** Controlled selection value. */
  value?: string | string[];
  /** Uncontrolled default selection. */
  defaultValue?: string | string[];
  /** Selection change callback. */
  onChange?: (value: string | string[]) => void;
  /** Default chip size inside group. */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  children: ReactNode;
}

const ChipGroup = ({
  multiple = false,
  value: valueProp,
  defaultValue,
  onChange,
  size,
  className,
  children,
}: ChipGroupProps) => {
  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = useState<string | string[]>(
    () => defaultValue ?? (multiple ? [] : '')
  );
  const current = isControlled ? valueProp : internal;

  const onToggle = (val: string) => {
    let next: string | string[];
    if (multiple) {
      const list = Array.isArray(current) ? current : [];
      next = list.includes(val)
        ? list.filter((item) => item !== val)
        : [...list, val];
    } else {
      next = val;
    }
    if (!isControlled) setInternal(next);
    onChange?.(next);
  };

  return (
    <ChipGroupContext.Provider
      value={{ multiple, value: current, onToggle, size }}
    >
      <div
        role="group"
        className={cn('inline-flex flex-wrap items-center gap-2', className)}
      >
        {children}
      </div>
    </ChipGroupContext.Provider>
  );
};

ChipGroup.displayName = 'ChipGroup';

const Chip = Object.assign(ChipBase, { Group: ChipGroup });

export { Chip, ChipGroup };
export type { ChipProps, ChipGroupProps };
