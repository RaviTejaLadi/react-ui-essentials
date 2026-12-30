import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils';

/**
 * Props for the {@link AspectRatio} component.
 */
interface AspectRatioProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Desired width-to-height ratio (for example `16 / 9`, `4 / 3`, or `1`).
   * @default 16 / 9
   */
  ratio?: number;
  /** Media or content constrained to the specified aspect ratio. */
  children?: ReactNode;
}

/**
 * Constrains its child content to a responsive width-to-height ratio using native CSS `aspect-ratio`.
 *
 * @example
 * ```tsx
 * import { AspectRatio } from 'win-ui/aspect-ratio';
 *
 * <AspectRatio ratio={16 / 9} className="rounded-lg">
 *   <img src="/preview.png" alt="Dashboard preview" />
 * </AspectRatio>
 * ```
 */
const AspectRatio = forwardRef<HTMLDivElement, AspectRatioProps>(
  ({ ratio = 16 / 9, className, style, children, ...rest }, ref) => {
    const safeRatio =
      typeof ratio === 'number' && Number.isFinite(ratio) && ratio > 0
        ? ratio
        : 16 / 9;

    return (
      <div
        ref={ref}
        className={cn(
          'win-ui',
          'relative block w-full overflow-hidden',
          '[&>*]:h-full [&>*]:w-full',
          '[&>iframe]:border-0 [&>img]:block [&>img]:object-cover [&>video]:block [&>video]:object-cover',
          className
        )}
        style={{
          aspectRatio: String(safeRatio),
          ...style,
        }}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

AspectRatio.displayName = 'AspectRatio';

export { AspectRatio };
export type { AspectRatioProps };
