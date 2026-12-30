import React, { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

const kbdVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center rounded-win-sm border border-border/90 font-sans font-medium leading-none select-none align-middle',
    'bg-gradient-to-b from-card to-muted/75 text-foreground',
    'shadow-[0_1px_0_1px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.65)]',
    'dark:from-muted dark:to-muted/65 dark:shadow-[0_1px_0_1px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]',
  ].join(' '),
  {
    variants: {
      size: {
        xs: 'h-4 min-w-[1rem] px-1 text-[10px]',
        sm: 'h-5 min-w-[1.25rem] px-1.5 text-[11px]',
        md: 'h-6 min-w-[1.5rem] px-2 text-xs',
        lg: 'h-7 min-w-[1.75rem] px-2.5 text-[13px]',
      },
    },
    defaultVariants: {
      size: 'sm',
    },
  }
);

/**
 * Size preset for {@link Kbd}.
 */
type KbdSize = NonNullable<VariantProps<typeof kbdVariants>['size']>;

/**
 * Props for the {@link Kbd} component.
 */
interface KbdProps
  extends React.HTMLAttributes<HTMLElement>, VariantProps<typeof kbdVariants> {
  /**
   * Keycap height, minimum width, padding, and font scale.
   * @default 'sm'
   */
  size?: KbdSize | null;
}

/**
 * Displays a keyboard key or shortcut combination in crisp Windows Fluent 2 keycap styling.
 *
 * @example
 * ```tsx
 * <span className="inline-flex items-center gap-1">
 *   <Kbd>⌘</Kbd>
 *   <Kbd>K</Kbd>
 * </span>
 * ```
 */
const Kbd = forwardRef<HTMLElement, KbdProps>(
  ({ size = 'sm', className, children, ...rest }, ref) => (
    <kbd
      ref={ref}
      className={cn('win-ui', kbdVariants({ size }), className)}
      {...rest}
    >
      {children}
    </kbd>
  )
);

Kbd.displayName = 'Kbd';

export { Kbd, kbdVariants };
export type { KbdProps, KbdSize };
