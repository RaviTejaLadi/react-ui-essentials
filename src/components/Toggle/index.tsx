import React, { createContext, useContext } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

/**
 * Tailwind class generator for `Toggle` and `ToggleGroupItem`.
 */
const toggleVariants = cva(
  [
    'inline-flex max-w-full shrink-0 items-center justify-center gap-1.5 rounded-win-sm text-[13px] font-medium tracking-[-0.01em] select-none',
    'transition-[background-color,color,border-color,box-shadow,transform] duration-150 ease-out',
    'active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100',
    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35',
    'disabled:pointer-events-none disabled:opacity-45',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'border border-transparent bg-transparent text-muted-foreground',
          'hover:bg-muted/80 hover:text-foreground',
          'data-[state=on]:border-border/70 data-[state=on]:bg-card data-[state=on]:text-foreground data-[state=on]:shadow-win-xs',
        ].join(' '),
        outline: [
          'border border-input bg-card/60 text-muted-foreground shadow-win-xs',
          'hover:bg-muted/80 hover:text-foreground',
          'data-[state=on]:border-primary/40 data-[state=on]:bg-primary-soft data-[state=on]:text-primary-soft-foreground',
        ].join(' '),
      },
      size: {
        sm: 'h-7 px-2.5 text-xs',
        md: 'h-8 px-3 text-[13px]',
        lg: 'h-9 px-3.5 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

/**
 * Props for the pressable `Toggle` button.
 */
export interface ToggleProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof toggleVariants> {
  /**
   * Visual style variant.
   * @default 'default'
   */
  variant?: VariantProps<typeof toggleVariants>['variant'];
  /**
   * Button size preset.
   * @default 'md'
   */
  size?: VariantProps<typeof toggleVariants>['size'];
  /** Controlled pressed state. When provided, manage updates via `onPressedChange`. */
  pressed?: boolean;
  /**
   * Initial pressed state for uncontrolled usage.
   * @default false
   */
  defaultPressed?: boolean;
  /** Callback fired whenever the pressed state toggles. */
  onPressedChange?: (pressed: boolean) => void;
}

/**
 * A pressable Windows Fluent 2-style toggle button exposing `aria-pressed` and `data-state="on" | "off"`.
 * Supports both controlled (`pressed` + `onPressedChange`) and uncontrolled (`defaultPressed`) usage.
 *
 * @example
 * ```tsx
 * import { Toggle } from 'win-ui/toggle';
 *
 * <Toggle defaultPressed variant="outline" size="sm">
 *   Auto-save
 * </Toggle>
 * ```
 */
const ToggleBase = React.forwardRef<HTMLButtonElement, ToggleProps>(
  (
    {
      className,
      variant,
      size,
      pressed,
      defaultPressed = false,
      onPressedChange,
      onClick,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const [internalPressed, setInternalPressed] =
      React.useState(defaultPressed);

    const isControlled = pressed !== undefined;
    const isPressed = isControlled ? pressed : internalPressed;

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      const newPressed = !isPressed;
      if (!isControlled) {
        setInternalPressed(newPressed);
      }
      onPressedChange?.(newPressed);
    };

    return (
      <button
        ref={ref}
        type={type}
        aria-pressed={isPressed}
        data-state={isPressed ? 'on' : 'off'}
        className={cn('win-ui', toggleVariants({ variant, size }), className)}
        onClick={handleClick}
        {...props}
      />
    );
  }
);

ToggleBase.displayName = 'Toggle';

type ToggleGroupContextValue = {
  value: string[];
  onChange: (value: string[]) => void;
  type: 'single' | 'multiple';
  disabled?: boolean;
};

const ToggleGroupContext = createContext<ToggleGroupContextValue | undefined>(
  undefined
);

/**
 * Props for the `ToggleGroup` container.
 */
export interface ToggleGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Selection mode controlling whether one or multiple items may be active.
   * @default 'multiple'
   */
  type?: 'single' | 'multiple';
  /** Controlled array of active item values. */
  value?: string[];
  /**
   * Initial active values for uncontrolled usage.
   * @default []
   */
  defaultValue?: string[];
  /** Callback fired when the active selection changes. */
  onValueChange?: (value: string[]) => void;
  /** Disables all nested `ToggleGroupItem` buttons when `true`. */
  disabled?: boolean;
  /**
   * Default variant cascaded to items that don't override it.
   * @default 'default'
   */
  variant?: VariantProps<typeof toggleVariants>['variant'];
  /**
   * Default size cascaded to items that don't override it.
   * @default 'md'
   */
  size?: VariantProps<typeof toggleVariants>['size'];
}

/**
 * Groups `ToggleGroupItem` buttons inside a responsive, wrapping Windows Fluent 2 segmented track.
 *
 * @example
 * ```tsx
 * import { ToggleGroup, ToggleGroupItem } from 'win-ui/toggle';
 *
 * <ToggleGroup type="single" defaultValue={['grid']} onValueChange={setView}>
 *   <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
 *   <ToggleGroupItem value="list">List</ToggleGroupItem>
 * </ToggleGroup>
 * ```
 */
export const ToggleGroup = React.forwardRef<HTMLDivElement, ToggleGroupProps>(
  (
    {
      type = 'multiple',
      value,
      defaultValue = [],
      onValueChange,
      disabled,
      className,
      variant = 'default',
      size = 'md',
      children,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] =
      React.useState<string[]>(defaultValue);

    const currentValue = value !== undefined ? value : internalValue;

    const handleValueChange = React.useCallback(
      (newValue: string[]) => {
        if (value === undefined) {
          setInternalValue(newValue);
        }
        onValueChange?.(newValue);
      },
      [onValueChange, value]
    );

    const contextValue = React.useMemo(
      () => ({
        value: currentValue,
        onChange: handleValueChange,
        type,
        disabled,
      }),
      [currentValue, handleValueChange, type, disabled]
    );

    return (
      <ToggleGroupContext.Provider value={contextValue}>
        <div
          ref={ref}
          className={cn(
            'inline-flex max-w-full flex-wrap items-center justify-center gap-0.5 rounded-win-md border border-border/70 bg-muted/75 p-0.5',
            className
          )}
          role="group"
          {...props}
        >
          {React.Children.map(children, (child) => {
            if (
              React.isValidElement<{
                variant?: typeof variant;
                size?: typeof size;
                disabled?: boolean;
              }>(child)
            ) {
              return React.cloneElement(child, {
                variant: child.props.variant ?? variant,
                size: child.props.size ?? size,
                disabled: child.props.disabled ?? disabled,
              });
            }
            return child;
          })}
        </div>
      </ToggleGroupContext.Provider>
    );
  }
);

ToggleGroup.displayName = 'ToggleGroup';

/**
 * Props for an individual `ToggleGroupItem`.
 */
export interface ToggleGroupItemProps extends ToggleProps {
  /** Unique string identifier contributed to the parent `ToggleGroup` selection. */
  value: string;
}

/**
 * A `Toggle` button synchronized with its enclosing `ToggleGroup`.
 */
export const ToggleGroupItem = React.forwardRef<
  HTMLButtonElement,
  ToggleGroupItemProps
>(({ value, disabled, ...props }, ref) => {
  const context = useContext(ToggleGroupContext);

  if (!context) {
    throw new Error('ToggleGroupItem must be used within a ToggleGroup');
  }

  const {
    value: selectedValues,
    onChange,
    type,
    disabled: groupDisabled,
  } = context;

  const isSelected = selectedValues.includes(value);

  const handlePressedChange = (pressed: boolean) => {
    if (pressed) {
      if (!isSelected) {
        onChange(type === 'single' ? [value] : [...selectedValues, value]);
      }
    } else if (isSelected && type === 'multiple') {
      onChange(selectedValues.filter((item) => item !== value));
    }
  };

  return (
    <Toggle
      ref={ref}
      pressed={isSelected}
      onPressedChange={handlePressedChange}
      disabled={groupDisabled || disabled}
      {...props}
    />
  );
});

ToggleGroupItem.displayName = 'ToggleGroupItem';

/** Compound Toggle button exposing `Toggle.Group` and `Toggle.GroupItem`. */
export const Toggle = Object.assign(ToggleBase, {
  Group: ToggleGroup,
  GroupItem: ToggleGroupItem,
});

export { toggleVariants };
