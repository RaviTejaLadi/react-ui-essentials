import * as React from 'react';
import { X } from "@/internal/icons";
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

type PillSize = 'xs' | 'sm' | 'md' | 'lg';
type PillVariant = 'default' | 'contrast' | 'primary' | 'subtle';

interface PillGroupContextValue {
  size?: PillSize;
  disabled?: boolean;
}

const PillGroupContext = React.createContext<PillGroupContextValue | null>(
  null
);

/**
 * Tailwind class generator for {@link Pill}.
 */
const pillVariants = cva(
  [
    'inline-flex max-w-full shrink-0 items-center gap-1 rounded-full border font-medium leading-none whitespace-nowrap select-none',
    'transition-[background-color,border-color,color,opacity,box-shadow] duration-150 ease-out',
  ].join(' '),
  {
    variants: {
      variant: {
        default: 'border-border/80 bg-muted/85 text-foreground',
        contrast: 'border-border bg-card text-foreground shadow-win-xs',
        primary:
          'border-primary-soft-border bg-primary-soft text-primary-soft-foreground',
        subtle: 'border-transparent bg-muted/55 text-foreground',
      },
      size: {
        xs: 'h-[18px] px-1.5 text-[11px]',
        sm: 'h-[22px] px-2 text-xs',
        md: 'h-6 px-2.5 text-[13px]',
        lg: 'h-7 px-3 text-sm',
      },
      disabled: {
        true: 'cursor-not-allowed opacity-45',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'sm',
      disabled: false,
    },
  }
);

const removeButtonSizes: Record<PillSize, string> = {
  xs: 'size-3.5 -mr-0.5',
  sm: 'size-4 -mr-1',
  md: 'size-[18px] -mr-1',
  lg: 'size-5 -mr-1',
};

const removeIconSizes: Record<PillSize, string> = {
  xs: 'size-2',
  sm: 'size-2.5',
  md: 'size-3',
  lg: 'size-3',
};

const pillGroupGapClasses = {
  xs: 'gap-1',
  sm: 'gap-1.5',
  md: 'gap-2',
} as const;

/**
 * Props for the {@link Pill} component.
 */
interface PillProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    Omit<VariantProps<typeof pillVariants>, 'disabled'> {
  /**
   * Visual surface style for the pill chip.
   * @default 'default'
   */
  variant?: PillVariant;
  /**
   * Height and typography preset. Inherits from {@link PillGroup} when omitted.
   * @default 'sm'
   */
  size?: PillSize;
  /**
   * Renders a compact remove button inside the pill.
   * @default false
   */
  withRemoveButton?: boolean;
  /** Callback fired when the remove button is clicked. */
  onRemove?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /**
   * Disables the pill and its remove button.
   * @default false
   */
  disabled?: boolean;
  /**
   * Accessible label for the remove button.
   * @default 'Remove'
   */
  removeButtonLabel?: string;
  /** Additional props forwarded to the remove button element. */
  removeButtonProps?: Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'onClick' | 'type'
  >;
}

/**
 * Props for the {@link PillGroup} layout container.
 */
interface PillGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Spacing preset between pills.
   * @default 'xs'
   */
  gap?: keyof typeof pillGroupGapClasses;
  /** Default pill size propagated to descendant {@link Pill} items. */
  size?: PillSize;
  /** Disables all descendant {@link Pill} items unless individually overridden. */
  disabled?: boolean;
}

/**
 * A compact Windows Fluent 2-inspired rounded chip with optional remove button and semantic contrast variants.
 *
 * @example
 * ```tsx
 * <PillGroup>
 *   <Pill withRemoveButton onRemove={() => console.log('removed')}>
 *     React
 *   </Pill>
 * </PillGroup>
 * ```
 */
const PillBase = React.forwardRef<HTMLSpanElement, PillProps>(
  (
    {
      children,
      className,
      variant = 'default',
      size,
      withRemoveButton = false,
      onRemove,
      disabled,
      removeButtonLabel = 'Remove',
      removeButtonProps,
      ...props
    },
    ref
  ) => {
    const groupContext = React.useContext(PillGroupContext);
    const resolvedSize: PillSize = size ?? groupContext?.size ?? 'sm';
    const resolvedDisabled = disabled ?? groupContext?.disabled ?? false;

    const {
      className: removeClassName,
      onMouseDown: removeOnMouseDown,
      'aria-label': removeAriaLabel,
      ...restRemoveProps
    } = removeButtonProps ?? {};

    return (
      <span
        ref={ref}
        data-disabled={resolvedDisabled ? '' : undefined}
        aria-disabled={resolvedDisabled || undefined}
        className={cn(
          'win-ui',
          pillVariants({
            variant,
            size: resolvedSize,
            disabled: resolvedDisabled,
          }),
          className
        )}
        {...props}
      >
        <span className="min-w-0 truncate">{children}</span>
        {withRemoveButton ? (
          <button
            type="button"
            disabled={resolvedDisabled}
            aria-label={removeAriaLabel ?? removeButtonLabel}
            onMouseDown={(event) => {
              removeOnMouseDown?.(event);
              if (!event.defaultPrevented) {
                event.preventDefault();
              }
            }}
            onClick={(event) => {
              event.stopPropagation();
              if (!resolvedDisabled) {
                onRemove?.(event);
              }
            }}
            className={cn(
              'inline-flex shrink-0 items-center justify-center rounded-full text-current opacity-60',
              'transition-[opacity,background-color] duration-150',
              'hover:bg-black/10 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
              'dark:hover:bg-white/15 disabled:pointer-events-none',
              removeButtonSizes[resolvedSize],
              removeClassName
            )}
            {...restRemoveProps}
          >
            <X
              className={removeIconSizes[resolvedSize]}
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </button>
        ) : null}
      </span>
    );
  }
);

/**
 * Wrapping horizontal container that shares default `size` and `disabled` state with nested {@link Pill} items.
 */
const PillGroup = React.forwardRef<HTMLDivElement, PillGroupProps>(
  ({ children, className, gap = 'xs', size, disabled, ...props }, ref) => {
    const contextValue = React.useMemo(
      () => ({ size, disabled }),
      [size, disabled]
    );

    return (
      <PillGroupContext.Provider value={contextValue}>
        <div
          ref={ref}
          role="group"
          data-disabled={disabled ? '' : undefined}
          className={cn(
            'flex min-w-0 flex-wrap items-center',
            pillGroupGapClasses[gap],
            className
          )}
          {...props}
        >
          {children}
        </div>
      </PillGroupContext.Provider>
    );
  }
);

PillBase.displayName = 'Pill';
PillGroup.displayName = 'PillGroup';

const Pill = Object.assign(PillBase, { Group: PillGroup });

export { Pill, PillGroup, pillVariants };
export type { PillProps, PillGroupProps, PillSize, PillVariant };
