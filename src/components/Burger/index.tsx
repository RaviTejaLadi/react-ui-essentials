import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

type BurgerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type BurgerColor =
  'default' | 'primary' | 'secondary' | 'danger' | 'light' | 'dark';

/**
 * Class-variance-authority style generator for {@link Burger}.
 */
const burgerVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center rounded-win-sm border border-transparent select-none',
    'transition-[background-color,border-color,color,transform] duration-150 ease-out',
    'active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100',
    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35',
    'disabled:pointer-events-none disabled:opacity-45',
  ].join(' '),
  {
    variants: {
      size: {
        xs: 'size-7',
        sm: 'size-8',
        md: 'size-9',
        lg: 'size-10',
        xl: 'size-11',
      },
      color: {
        default: 'text-foreground hover:bg-muted/80 active:bg-muted',
        primary: 'text-primary hover:bg-primary-soft active:bg-primary-soft/80',
        secondary:
          'text-secondary-soft-foreground hover:bg-secondary-soft active:bg-muted',
        danger: 'text-danger hover:bg-danger-soft active:bg-danger-soft/80',
        light: 'text-light-foreground hover:bg-light/80 active:bg-light',
        dark: 'text-dark-foreground hover:bg-white/10 active:bg-white/15',
      },
    },
    defaultVariants: {
      size: 'md',
      color: 'default',
    },
  }
);

const BAR_METRICS: Record<
  BurgerSize,
  { width: number; height: number; offset: number }
> = {
  xs: { width: 14, height: 1.5, offset: 4.5 },
  sm: { width: 16, height: 1.75, offset: 5 },
  md: { width: 18, height: 2, offset: 6 },
  lg: { width: 22, height: 2, offset: 7 },
  xl: { width: 26, height: 2.5, offset: 8.5 },
};

/**
 * Props for the {@link Burger} animated menu toggle button.
 */
interface BurgerProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'>,
    VariantProps<typeof burgerVariants> {
  /**
   * Controls whether the icon renders in the open (`X`) or closed (3-bar) state.
   * Automatically drives `aria-expanded`.
   * @default false
   */
  opened?: boolean;
  /**
   * Hit-target and bar-dimension preset.
   * @default 'md'
   */
  size?: BurgerSize;
  /**
   * Foreground and hover tint preset.
   * @default 'default'
   */
  color?: BurgerColor;
  /** Optional custom bar thickness in pixels. */
  lineSize?: number;
  /**
   * Transition duration in milliseconds for the bar morph animation.
   * Automatically disabled when `prefers-reduced-motion: reduce` is active.
   * @default 200
   */
  transitionDuration?: number;
}

/**
 * Accessible animated 3-bar hamburger-to-close toggle button crafted for Windows Fluent 2 toolbars and drawers.
 *
 * @example
 * ```tsx
 * import { Burger } from 'win-ui/burger';
 *
 * <Burger
 *   opened={menuOpen}
 *   onClick={() => setMenuOpen((prev) => !prev)}
 *   aria-label="Toggle navigation menu"
 *   aria-controls="sidebar-nav"
 * />
 * ```
 */
const Burger = forwardRef<HTMLButtonElement, BurgerProps>(
  (
    {
      opened = false,
      size = 'md',
      color = 'default',
      lineSize,
      transitionDuration = 200,
      type = 'button',
      className,
      'aria-label': ariaLabel = 'Toggle navigation',
      'aria-expanded': ariaExpanded,
      ...rest
    },
    ref
  ) => {
    const metrics = BAR_METRICS[size];
    const barHeight = lineSize ?? metrics.height;
    const transitionStyle = {
      transitionDuration: `${transitionDuration}ms`,
    };

    const barBaseClass =
      'absolute left-0 right-0 top-1/2 rounded-full bg-current transition-[transform,opacity] ease-out motion-reduce:transition-none';

    return (
      <button
        ref={ref}
        type={type}
        aria-label={ariaLabel}
        aria-expanded={ariaExpanded ?? opened}
        data-opened={opened ? 'true' : 'false'}
        className={cn('win-ui', burgerVariants({ size, color }), className)}
        {...rest}
      >
        <span
          aria-hidden="true"
          className="relative inline-block"
          style={{
            width: `${metrics.width}px`,
            height: `${metrics.offset * 2 + barHeight}px`,
          }}
        >
          <span
            className={barBaseClass}
            style={{
              height: `${barHeight}px`,
              marginTop: `${-barHeight / 2}px`,
              transform: opened
                ? 'translateY(0px) rotate(45deg)'
                : `translateY(${-metrics.offset}px) rotate(0deg)`,
              ...transitionStyle,
            }}
          />
          <span
            className={barBaseClass}
            style={{
              height: `${barHeight}px`,
              marginTop: `${-barHeight / 2}px`,
              opacity: opened ? 0 : 1,
              transform: opened ? 'scaleX(0.35)' : 'scaleX(1)',
              ...transitionStyle,
            }}
          />
          <span
            className={barBaseClass}
            style={{
              height: `${barHeight}px`,
              marginTop: `${-barHeight / 2}px`,
              transform: opened
                ? 'translateY(0px) rotate(-45deg)'
                : `translateY(${metrics.offset}px) rotate(0deg)`,
              ...transitionStyle,
            }}
          />
        </span>
      </button>
    );
  }
);

Burger.displayName = 'Burger';

export { Burger, burgerVariants };
export type { BurgerProps, BurgerSize, BurgerColor };
