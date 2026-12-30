import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

type LoaderVariant = 'spinner' | 'dots' | 'bars';
type LoaderSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type LoaderColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'help'
  | 'light'
  | 'dark'
  | 'current';

/**
 * Class-variance-authority style generator for {@link Loader}.
 */
const loaderVariants = cva(
  'inline-flex shrink-0 items-center justify-center align-middle',
  {
    variants: {
      size: {
        xs: 'h-3.5',
        sm: 'h-[18px]',
        md: 'h-6',
        lg: 'h-8',
        xl: 'h-11',
      },
      color: {
        primary: 'text-primary',
        secondary: 'text-muted-foreground',
        success: 'text-success',
        danger: 'text-danger',
        warning: 'text-warning',
        info: 'text-info',
        help: 'text-help',
        light: 'text-light-foreground/75',
        dark: 'text-foreground',
        current: 'text-current',
      },
    },
    defaultVariants: {
      size: 'md',
      color: 'primary',
    },
  }
);

const TICKS = Array.from({ length: 12 }, (_, index) => index);

const SPINNER_SIZES: Record<LoaderSize, string> = {
  xs: 'size-3.5',
  sm: 'size-[18px]',
  md: 'size-6',
  lg: 'size-8',
  xl: 'size-11',
};

const DOT_SIZES: Record<LoaderSize, string> = {
  xs: 'size-1',
  sm: 'size-1.5',
  md: 'size-2',
  lg: 'size-2.5',
  xl: 'size-3',
};

const BAR_METRICS: Record<LoaderSize, { width: string; heights: string[] }> = {
  xs: { width: 'w-[2px]', heights: ['h-2', 'h-3.5', 'h-2.5', 'h-3'] },
  sm: { width: 'w-[2.5px]', heights: ['h-2.5', 'h-[18px]', 'h-3.5', 'h-4'] },
  md: { width: 'w-[3px]', heights: ['h-3.5', 'h-6', 'h-4', 'h-5'] },
  lg: { width: 'w-1', heights: ['h-4', 'h-8', 'h-5', 'h-6'] },
  xl: { width: 'w-[5px]', heights: ['h-6', 'h-11', 'h-7', 'h-9'] },
};

/**
 * Props for the {@link Loader} feedback indicator.
 */
interface LoaderProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, 'color'>,
    VariantProps<typeof loaderVariants> {
  /**
   * Visual animation style.
   * @default 'spinner'
   */
  variant?: LoaderVariant;
  /**
   * Size preset scaling the indicator dimensions.
   * @default 'md'
   */
  size?: LoaderSize;
  /**
   * Semantic color tint applied via `currentColor`.
   * @default 'primary'
   */
  color?: LoaderColor;
  /**
   * Accessible status label announced by screen readers.
   * @default 'Loading'
   */
  label?: string;
}

/**
 * Multi-variant Windows Fluent 2 activity loader supporting radial `spinner`, bouncing `dots`,
 * and pulsing `bars` with semantic color tokens and reduced-motion safeguards.
 *
 * @example
 * ```tsx
 * import { Loader } from 'win-ui/loader';
 *
 * <Loader variant="dots" size="md" color="primary" label="Syncing library" />
 * ```
 */
const Loader = forwardRef<HTMLDivElement, LoaderProps>(
  (
    {
      variant = 'spinner',
      size = 'md',
      color = 'primary',
      label = 'Loading',
      'aria-label': ariaLabel,
      className,
      ...rest
    },
    ref
  ) => {
    const resolvedLabel = ariaLabel ?? label;

    return (
      <div
        ref={ref}
        role="status"
        aria-label={resolvedLabel}
        data-variant={variant}
        className={cn(
          'win-ui',
          loaderVariants({ size, color }),
          variant === 'spinner' && SPINNER_SIZES[size],
          variant === 'dots' && 'gap-1',
          variant === 'bars' && 'gap-[3px]',
          className
        )}
        {...rest}
      >
        {variant === 'spinner' ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full motion-reduce:[&_rect]:![animation:none]"
            aria-hidden="true"
          >
            {TICKS.map((tick) => (
              <rect
                key={tick}
                x="11"
                y="2.5"
                width="2"
                height="5.5"
                rx="1"
                fill="currentColor"
                transform={`rotate(${tick * 30} 12 12)`}
                style={{
                  opacity: 0.16 + ((tick + 1) / TICKS.length) * 0.84,
                  animation: `win-tick-fade 0.96s linear ${-(TICKS.length - tick) * 0.08}s infinite`,
                }}
              />
            ))}
          </svg>
        ) : null}

        {variant === 'dots'
          ? [0, 1, 2].map((index) => (
              <span
                key={index}
                aria-hidden="true"
                className={cn(
                  'inline-block rounded-full bg-current animate-bounce motion-reduce:animate-none',
                  DOT_SIZES[size]
                )}
                style={{ animationDelay: `${index * 150}ms` }}
              />
            ))
          : null}

        {variant === 'bars'
          ? BAR_METRICS[size].heights.map((heightClass, index) => (
              <span
                key={index}
                aria-hidden="true"
                className={cn(
                  'inline-block rounded-full bg-current animate-pulse motion-reduce:animate-none',
                  BAR_METRICS[size].width,
                  heightClass
                )}
                style={{ animationDelay: `${index * 120}ms` }}
              />
            ))
          : null}
      </div>
    );
  }
);

Loader.displayName = 'Loader';

export { Loader, loaderVariants };
export type { LoaderProps, LoaderVariant, LoaderSize, LoaderColor };
