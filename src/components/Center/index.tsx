import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils';

/**
 * Props for the {@link Center} component.
 */
interface CenterProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Renders an `inline-flex` container instead of a block `flex` container.
   * @default false
   */
  inline?: boolean;
  /** Content centered horizontally and vertically. */
  children?: ReactNode;
}

/**
 * Centers content both horizontally and vertically along both flex axes.
 *
 * @example
 * ```tsx
 * import { Center } from 'win-ui/center';
 *
 * <Center className="h-32 rounded-lg border border-border bg-card">
 *   <span>Centered content</span>
 * </Center>
 * ```
 */
const Center = forwardRef<HTMLDivElement, CenterProps>(
  ({ inline = false, className, children, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'win-ui',
          inline ? 'inline-flex' : 'flex',
          'items-center justify-center',
          className
        )}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

Center.displayName = 'Center';

export { Center };
export type { CenterProps };
