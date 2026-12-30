import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

const themeIconVariants = cva(
  'inline-flex shrink-0 items-center justify-center [&_svg]:size-[55%]',
  {
    variants: {
      variant: {
        filled: '',
        light: '',
        outline: 'border bg-transparent',
        subtle: 'bg-transparent',
      },
      color: {
        primary: '',
        secondary: '',
        success: '',
        danger: '',
        warning: '',
        info: '',
      },
      size: {
        xs: 'size-5',
        sm: 'size-7',
        md: 'size-9',
        lg: 'size-11',
        xl: 'size-14',
      },
      radius: {
        sm: 'rounded-win-sm',
        md: 'rounded-win-md',
        lg: 'rounded-win-lg',
        full: 'rounded-full',
      },
    },
    compoundVariants: [
      {
        variant: 'filled',
        color: 'primary',
        class: 'bg-primary text-primary-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'secondary',
        class: 'bg-secondary text-secondary-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'success',
        class: 'bg-success text-success-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'danger',
        class: 'bg-danger text-danger-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'warning',
        class: 'bg-warning text-warning-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'info',
        class: 'bg-info text-info-foreground shadow-win-xs',
      },
      {
        variant: 'light',
        color: 'primary',
        class: 'bg-primary-soft text-primary-soft-foreground',
      },
      {
        variant: 'light',
        color: 'secondary',
        class: 'bg-secondary-soft text-secondary-soft-foreground',
      },
      {
        variant: 'light',
        color: 'success',
        class: 'bg-success-soft text-success-soft-foreground',
      },
      {
        variant: 'light',
        color: 'danger',
        class: 'bg-danger-soft text-danger-soft-foreground',
      },
      {
        variant: 'light',
        color: 'warning',
        class: 'bg-warning-soft text-warning-soft-foreground',
      },
      {
        variant: 'light',
        color: 'info',
        class: 'bg-info-soft text-info-soft-foreground',
      },
      {
        variant: 'outline',
        color: 'primary',
        class: 'border-primary/50 text-primary',
      },
      {
        variant: 'outline',
        color: 'secondary',
        class: 'border-border text-muted-foreground',
      },
      {
        variant: 'outline',
        color: 'success',
        class: 'border-success/50 text-success',
      },
      {
        variant: 'outline',
        color: 'danger',
        class: 'border-danger/50 text-danger',
      },
      {
        variant: 'outline',
        color: 'warning',
        class: 'border-warning/50 text-warning',
      },
      { variant: 'outline', color: 'info', class: 'border-info/50 text-info' },
      { variant: 'subtle', color: 'primary', class: 'text-primary' },
      { variant: 'subtle', color: 'secondary', class: 'text-muted-foreground' },
      { variant: 'subtle', color: 'success', class: 'text-success' },
      { variant: 'subtle', color: 'danger', class: 'text-danger' },
      { variant: 'subtle', color: 'warning', class: 'text-warning' },
      { variant: 'subtle', color: 'info', class: 'text-info' },
    ],
    defaultVariants: {
      variant: 'light',
      color: 'primary',
      size: 'md',
      radius: 'md',
    },
  }
);

interface ThemeIconProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, 'color'>,
    VariantProps<typeof themeIconVariants> {}

const ThemeIcon = forwardRef<HTMLSpanElement, ThemeIconProps>(
  ({ className, variant, color, size, radius, ...rest }, ref) => (
    <span
      ref={ref}
      className={cn(
        'win-ui',
        themeIconVariants({ variant, color, size, radius }),
        className
      )}
      {...rest}
    />
  )
);

ThemeIcon.displayName = 'ThemeIcon';

export { ThemeIcon, themeIconVariants };
export type { ThemeIconProps };
