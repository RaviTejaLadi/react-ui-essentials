import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

const markVariants = cva(
  'rounded-win-sm px-1 py-0.5 font-medium text-inherit box-decoration-clone',
  {
    variants: {
      variant: {
        warning: 'bg-warning-soft text-warning-soft-foreground',
        primary: 'bg-primary-soft text-primary-soft-foreground',
        success: 'bg-success-soft text-success-soft-foreground',
        danger: 'bg-danger-soft text-danger-soft-foreground',
        info: 'bg-info-soft text-info-soft-foreground',
        neutral: 'bg-muted text-foreground',
      },
    },
    defaultVariants: {
      variant: 'warning',
    },
  }
);

interface MarkProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof markVariants> {}

const Mark = forwardRef<HTMLElement, MarkProps>(
  ({ className, variant, ...rest }, ref) => (
    <mark
      ref={ref}
      className={cn('win-ui', markVariants({ variant }), className)}
      {...rest}
    />
  )
);

Mark.displayName = 'Mark';

export { Mark, markVariants };
export type { MarkProps };
