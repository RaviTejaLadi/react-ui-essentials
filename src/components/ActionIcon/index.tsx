import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Loader2 } from "@/internal/icons";
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

const actionIconVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center align-middle select-none',
    'transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-150 ease-out',
    'active:scale-[0.95] motion-reduce:transition-none motion-reduce:active:scale-100',
    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35',
    'disabled:pointer-events-none disabled:opacity-45',
    '[&_svg]:size-[1em]',
  ].join(' '),
  {
    variants: {
      variant: {
        primary:
          'border border-black/10 dark:border-white/15 bg-primary text-primary-foreground shadow-win-xs hover:bg-primary-hover',
        secondary:
          'border border-black/10 dark:border-white/15 bg-secondary text-secondary-foreground shadow-win-xs hover:bg-secondary-hover',
        success:
          'border border-black/10 dark:border-white/15 bg-success text-success-foreground shadow-win-xs hover:bg-success-hover',
        danger:
          'border border-black/10 dark:border-white/15 bg-danger text-danger-foreground shadow-win-xs hover:bg-danger-hover',
        warning:
          'border border-black/10 dark:border-white/15 bg-warning text-warning-foreground shadow-win-xs hover:bg-warning-hover',
        info: 'border border-black/10 dark:border-white/15 bg-info text-info-foreground shadow-win-xs hover:bg-info-hover',
        outline:
          'border border-input bg-card text-foreground shadow-win-xs hover:bg-muted/80',
        light:
          'border border-transparent bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft/80',
        subtle:
          'border border-transparent bg-transparent text-muted-foreground hover:bg-muted/80 hover:text-foreground',
      },
      size: {
        xs: 'size-6 text-[12px]',
        sm: 'size-7 text-[14px]',
        md: 'size-8 text-[15px]',
        lg: 'size-9 text-[16px]',
        xl: 'size-11 text-[20px]',
      },
      rounded: {
        true: 'rounded-full',
        false: 'rounded-win-sm',
      },
    },
    defaultVariants: {
      variant: 'outline',
      size: 'md',
      rounded: false,
    },
  }
);

interface ActionIconProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof actionIconVariants> {
  loading?: boolean;
  children?: ReactNode;
}

const ActionIcon = forwardRef<HTMLButtonElement, ActionIconProps>(
  (
    {
      className,
      variant,
      size,
      rounded,
      loading = false,
      disabled = false,
      type = 'button',
      children,
      ...rest
    },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'win-ui',
        actionIconVariants({ variant, size, rounded }),
        className
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        children
      )}
    </button>
  )
);

ActionIcon.displayName = 'ActionIcon';

export { ActionIcon, actionIconVariants };
export type { ActionIconProps };
