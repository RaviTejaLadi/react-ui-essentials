import React, { forwardRef } from 'react';
import { Check } from "@/internal/icons";
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, getReadableTextColor } from '@/utils';

const colorSwatchVariants = cva(
  [
    'relative inline-flex shrink-0 items-center justify-center overflow-hidden select-none align-middle',
    'transition-transform duration-150 ease-out motion-reduce:transition-none',
  ].join(' '),
  {
    variants: {
      size: {
        xs: 'h-4 w-4 [&_svg]:h-2.5 [&_svg]:w-2.5',
        sm: 'h-6 w-6 [&_svg]:h-3 [&_svg]:w-3',
        md: 'h-8 w-8 [&_svg]:h-4 [&_svg]:w-4',
        lg: 'h-10 w-10 [&_svg]:h-5 [&_svg]:w-5',
        xl: 'h-12 w-12 [&_svg]:h-6 [&_svg]:w-6',
      },
      radius: {
        none: 'rounded-none',
        sm: 'rounded-win-sm',
        md: 'rounded-win-sm',
        lg: 'rounded-win-md',
        full: 'rounded-full',
      },
      withShadow: {
        true: 'shadow-win-xs ring-1 ring-inset ring-black/12 dark:ring-white/15',
        false: 'ring-1 ring-inset ring-black/10 dark:ring-white/12',
      },
    },
    defaultVariants: {
      size: 'md',
      radius: 'md',
      withShadow: true,
    },
  }
);

/**
 * Size preset for {@link ColorSwatch}.
 */
type ColorSwatchSize =
  NonNullable<VariantProps<typeof colorSwatchVariants>['size']> | number;

/**
 * Radius preset for {@link ColorSwatch}.
 */
type ColorSwatchRadius = NonNullable<
  VariantProps<typeof colorSwatchVariants>['radius']
>;

type ColorSwatchOwnProps = {
  /** CSS color value rendered above the checkerboard transparency backdrop. */
  color: string;
  /**
   * Swatch dimension preset or explicit pixel size.
   * @default 'md'
   */
  size?: ColorSwatchSize;
  /**
   * Corner geometry preset.
   * @default 'md'
   */
  radius?: ColorSwatchRadius;
  /**
   * Adds subtle Windows Fluent 2 inset hairline border and drop shadow.
   * @default true
   */
  withShadow?: boolean;
  /** Renders a high-contrast checkmark overlay inside the swatch. */
  checked?: boolean;
  /** Underlying element or component type (e.g. `'button'`, `'span'`, `'div'`). */
  component?: React.ElementType;
  /** Optional custom overlay content (rendered above the color layer). */
  children?: React.ReactNode;
};

/**
 * Props for the {@link ColorSwatch} component.
 */
type ColorSwatchProps = ColorSwatchOwnProps &
  Omit<
    React.AllHTMLAttributes<HTMLElement>,
    keyof ColorSwatchOwnProps | 'as'
  > & {
    /** Native button `type` when `component="button"`. */
    type?: 'button' | 'submit' | 'reset';
  };

const CHECKERBOARD_STYLE: React.CSSProperties = {
  backgroundColor: 'hsl(var(--card))',
  backgroundImage:
    'conic-gradient(rgba(128, 128, 128, 0.24) 25%, transparent 25% 50%, rgba(128, 128, 128, 0.24) 50% 75%, transparent 75%)',
  backgroundSize: '8px 8px',
};

/**
 * A rounded color preview swatch with a transparency checkerboard backdrop,
 * optional checkmark selection overlay, and button support.
 *
 * @example
 * ```tsx
 * <ColorSwatch
 *   component="button"
 *   color="rgba(0, 113, 227, 0.72)"
 *   checked
 *   aria-label="System Blue"
 *   onClick={() => {}}
 * />
 * ```
 */
const ColorSwatch = forwardRef<HTMLElement, ColorSwatchProps>(
  (
    {
      color,
      size = 'md',
      radius = 'md',
      withShadow = true,
      checked = false,
      component = 'div',
      className,
      style,
      children,
      type,
      ...rest
    },
    ref
  ) => {
    const Component = component;
    const isNumericSize = typeof size === 'number';
    const isInteractive = component === 'button' || component === 'a';
    const checkColor = getReadableTextColor(color);

    const computedStyle: React.CSSProperties = {
      ...CHECKERBOARD_STYLE,
      ...(isNumericSize
        ? { width: `${size}px`, height: `${size}px` }
        : undefined),
      ...style,
    };

    const elementProps = {
      ...(component === 'button' ? { type: type ?? 'button' } : {}),
      ...(component === 'button' && checked !== undefined
        ? { 'aria-pressed': rest['aria-pressed'] ?? checked }
        : {}),
      ...rest,
    };

    return (
      <Component
        ref={ref}
        className={cn(
          'win-ui',
          colorSwatchVariants({
            size: isNumericSize ? undefined : size,
            radius,
            withShadow,
          }),
          isInteractive &&
            'cursor-pointer appearance-none border-0 p-0 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 active:scale-95',
          className
        )}
        style={computedStyle}
        data-checked={checked ? 'true' : undefined}
        {...elementProps}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ backgroundColor: color }}
        />
        {checked || children ? (
          <span
            className="relative z-10 inline-flex items-center justify-center"
            style={checked && !children ? { color: checkColor } : undefined}
          >
            {children ?? <Check strokeWidth={2.75} aria-hidden="true" />}
          </span>
        ) : null}
      </Component>
    );
  }
);

ColorSwatch.displayName = 'ColorSwatch';

export { ColorSwatch, colorSwatchVariants };
export type { ColorSwatchProps, ColorSwatchSize, ColorSwatchRadius };
