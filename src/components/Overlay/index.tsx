import * as React from 'react';
import { cn } from '@/utils';

/**
 * Props for the {@link Overlay} backdrop/scrim component.
 */
interface OverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Opacity of the scrim layer (`0` to `1`).
   * Applied solely to the backdrop so centered children remain fully opaque.
   * @default 0.36
   */
  opacity?: number;
  /**
   * Backdrop blur amount. Pass `true` for a default Windows Fluent 2 frosted blur (`6px`),
   * a number for pixels, or any CSS length string (e.g. `'12px'`).
   * @default false
   */
  blur?: boolean | number | string;
  /**
   * CSS color of the scrim layer.
   * @default '#000000'
   */
  color?: string;
  /**
   * Uses `position: fixed` to cover the viewport instead of `position: absolute`.
   * @default false
   */
  fixed?: boolean;
  /**
   * Centers children horizontally and vertically within the overlay.
   * @default false
   */
  center?: boolean;
  /**
   * Explicit CSS `z-index` for the overlay.
   * @default 40
   */
  zIndex?: number;
  /** Optional click handler invoked when the overlay is clicked. */
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

function resolveBlur(blur?: boolean | number | string): string | undefined {
  if (!blur) return undefined;
  if (blur === true) return 'blur(6px)';
  if (typeof blur === 'number') return blur > 0 ? `blur(${blur}px)` : undefined;
  return `blur(${blur})`;
}

/**
 * A translucent Windows Fluent 2 scrim/backdrop layer for modals, drawers, and loading surfaces.
 *
 * @remarks
 * Keeps centered foreground `children` crisp by applying `color` and `opacity`
 * to a dedicated `aria-hidden` backdrop layer when children are present.
 *
 * @example
 * ```tsx
 * <div className="relative h-48 overflow-hidden rounded-lg">
 *   <img src="/preview.png" alt="Preview" />
 *   <Overlay blur={4} opacity={0.4} center onClick={() => setDismissed(true)}>
 *     <span className="text-sm font-medium text-white">Click to dismiss</span>
 *   </Overlay>
 * </div>
 * ```
 */
const Overlay = React.forwardRef<HTMLDivElement, OverlayProps>(
  (
    {
      opacity = 0.36,
      blur = false,
      color = '#000000',
      fixed = false,
      center = false,
      zIndex = 40,
      className,
      style,
      children,
      onClick,
      ...rest
    },
    ref
  ) => {
    const blurValue = resolveBlur(blur);
    const backdropStyle: React.CSSProperties = {
      backgroundColor: color,
      opacity,
      ...(blurValue
        ? {
            backdropFilter: blurValue,
            WebkitBackdropFilter: blurValue,
          }
        : {}),
    };

    const hasChildren = React.Children.count(children) > 0;

    return (
      <div
        ref={ref}
        data-fixed={fixed ? 'true' : undefined}
        data-center={center ? 'true' : undefined}
        onClick={onClick}
        className={cn(
          'win-ui',
          'inset-0',
          fixed ? 'fixed' : 'absolute',
          center && 'flex items-center justify-center',
          className
        )}
        style={{
          zIndex,
          ...(hasChildren ? undefined : backdropStyle),
          ...style,
        }}
        {...rest}
      >
        {hasChildren ? (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={backdropStyle}
            />
            <div className="relative z-[1]">{children}</div>
          </>
        ) : null}
      </div>
    );
  }
);

Overlay.displayName = 'Overlay';

export { Overlay };
export type { OverlayProps };
