import {
  forwardRef,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';

interface SegmentedControlItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

interface SegmentedControlProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange'
> {
  /** Selectable options (strings or `{ value, label, disabled }`). */
  data: Array<string | SegmentedControlItem>;
  /** Controlled active value. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  /** Change callback emitting the selected value. */
  onChange?: (value: string) => void;
  /** Stretch equally to fill container width. @default false */
  fullWidth?: boolean;
  /** Size preset. @default 'md' */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Orientation. @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
  /** Disable entire control. @default false */
  disabled?: boolean;
}

const SEG_SIZE: Record<'xs' | 'sm' | 'md' | 'lg', string> = {
  xs: 'px-2 py-0.5 text-[11px]',
  sm: 'px-2.5 py-1 text-xs',
  md: 'px-3 py-1 text-[13px]',
  lg: 'px-4 py-1.5 text-sm',
};

/**
 * Windows Fluent 2-inspired SegmentedControl implementing the accessible `radiogroup` pattern
 * with roving tabindex and Arrow/Home/End keyboard navigation.
 */
const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  (
    {
      className,
      data,
      value: valueProp,
      defaultValue,
      onChange,
      fullWidth = false,
      size = 'md',
      orientation = 'horizontal',
      disabled = false,
      ...rest
    },
    ref
  ) => {
    const items: SegmentedControlItem[] = data.map((entry) =>
      typeof entry === 'string' ? { value: entry, label: entry } : entry
    );
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(
      () => defaultValue ?? items.find((i) => !i.disabled)?.value ?? ''
    );
    const current = isControlled ? valueProp : internalVal;
    const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

    const selectAt = (idx: number) => {
      const target = items[idx];
      if (!target || target.disabled || disabled) return;
      if (!isControlled) setInternalVal(target.value);
      onChange?.(target.value);
      buttonRefs.current[idx]?.focus();
    };

    const moveFocus = (start: number, delta: 1 | -1) => {
      const len = items.length;
      if (len === 0) return;
      for (let step = 1; step <= len; step++) {
        const nextIdx = (start + delta * step + len) % len;
        if (!items[nextIdx]?.disabled) {
          selectAt(nextIdx);
          return;
        }
      }
    };

    return (
      <div
        ref={ref}
        role="radiogroup"
        aria-orientation={orientation}
        aria-disabled={disabled || undefined}
        className={cn(
          'win-ui win-ui-no-scrollbar bg-muted/85 border-border/60 inline-flex max-w-full overflow-x-auto win-ui-no-scrollbar max-w-full overflow-x-auto rounded-win-md border p-0.5 select-none',
          orientation === 'vertical' ? 'flex-col' : 'flex-row',
          fullWidth && 'w-full',
          disabled && 'opacity-50',
          className
        )}
        {...rest}
      >
        {items.map((item, idx) => {
          const active = item.value === current;
          const isDisabled = disabled || Boolean(item.disabled);
          return (
            <button
              key={item.value}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={isDisabled}
              tabIndex={active ? 0 : -1}
              onClick={() => selectAt(idx)}
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                  event.preventDefault();
                  moveFocus(idx, 1);
                } else if (
                  event.key === 'ArrowLeft' ||
                  event.key === 'ArrowUp'
                ) {
                  event.preventDefault();
                  moveFocus(idx, -1);
                } else if (event.key === 'Home') {
                  event.preventDefault();
                  const first = items.findIndex((i) => !i.disabled);
                  if (first >= 0) selectAt(first);
                } else if (event.key === 'End') {
                  event.preventDefault();
                  for (let i = items.length - 1; i >= 0; i--) {
                    if (!items[i].disabled) {
                      selectAt(i);
                      break;
                    }
                  }
                }
              }}
              className={cn(
                'relative cursor-pointer rounded-win-sm font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45 disabled:cursor-not-allowed disabled:opacity-45',
                SEG_SIZE[size],
                fullWidth && 'flex-1 text-center',
                active
                  ? 'bg-card text-foreground shadow-win-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    );
  }
);

SegmentedControl.displayName = 'SegmentedControl';

export { SegmentedControl };
export type { SegmentedControlProps, SegmentedControlItem };
