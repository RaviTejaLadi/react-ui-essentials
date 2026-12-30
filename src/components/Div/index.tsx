import React, { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/utils';

/**
 * Class-variance-authority style generator for {@link Div}.
 */
const divVariants = cva(
  'min-w-0 max-w-full rounded-xl bg-card text-card-foreground transition-colors duration-150',
  {
    variants: {
      borderStyle: {
        solid: 'border border-solid border-border/85',
        dashed: 'border border-dashed border-border',
        dotted: 'border border-dotted border-border',
        none: 'border-0',
      },
    },
    defaultVariants: {
      borderStyle: 'none',
    },
  }
);

/**
 * Props for the {@link Div} surface wrapper.
 */
interface DivProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Hairline border style preset applied around the rounded surface.
   * @default 'none'
   */
  borderStyle?: 'solid' | 'dashed' | 'dotted' | 'none';
}

/**
 * Lightweight rounded surface `<div>` with optional Windows Fluent 2 hairline border presets.
 *
 * @example
 * ```tsx
 * <Div borderStyle="solid" className="p-4">
 *   Grouped surface content
 * </Div>
 * ```
 */
const Div = forwardRef<HTMLDivElement, DivProps>(
  ({ children, className, style, borderStyle, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn('win-ui', divVariants({ borderStyle }), className)}
      style={style}
      {...rest}
    >
      {children}
    </div>
  )
);

Div.displayName = 'Div';

export { Div, divVariants, type DivProps };
