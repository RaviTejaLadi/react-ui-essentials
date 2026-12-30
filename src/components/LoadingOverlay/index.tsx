import * as React from 'react';
import { cn } from '@/utils';
import { Spinner } from '../Spinner';

/**
 * Props for the {@link LoadingOverlay} component.
 */
interface LoadingOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Controls visibility of the loading overlay. */
  visible: boolean;
  /** Custom loader node rendered in the center; defaults to Windows Fluent 2 {@link Spinner}. */
  loader?: React.ReactNode;
  /**
   * Opacity of the frosted scrim background (`0` to `1`).
   * @default 0.72
   */
  overlayOpacity?: number;
  /**
   * Backdrop blur applied behind the spinner (`true` = `4px`, number = px, string = CSS length).
   * @default 4
   */
  overlayBlur?: boolean | number | string;
  /**
   * CSS `z-index` of the overlay within its positioned parent.
   * @default 50
   */
  zIndex?: number;
  /**
   * Accessible announcement label when loading.
   * @default 'Loading'
   */
  label?: string;
}

function resolveBlur(blur?: boolean | number | string): string | undefined {
  if (!blur) return undefined;
  if (blur === true) return 'blur(4px)';
  if (typeof blur === 'number') return blur > 0 ? `blur(${blur}px)` : undefined;
  return `blur(${blur})`;
}

/**
 * Positioned frosted-glass loading overlay placed inside a `position: relative` container.
 *
 * @remarks
 * Marks the overlay region with `role="status"`, `aria-busy="true"`, and `aria-live="polite"`.
 * Keeps the spinner or custom loader at full opacity over a translucent light/dark adaptive scrim.
 *
 * @example
 * ```tsx
 * <div className="relative rounded-xl border border-border p-6">
 *   <LoadingOverlay visible={isSaving} label="Saving document" />
 *   <p>Editor content</p>
 * </div>
 * ```
 */
const LoadingOverlay = React.forwardRef<HTMLDivElement, LoadingOverlayProps>(
  (
    {
      visible,
      loader,
      overlayOpacity = 0.72,
      overlayBlur = 4,
      zIndex = 50,
      label = 'Loading',
      className,
      style,
      'aria-label': ariaLabel,
      ...rest
    },
    ref
  ) => {
    if (!visible) return null;

    const blurValue = resolveBlur(overlayBlur);

    return (
      <div
        ref={ref}
        role="status"
        aria-busy="true"
        aria-live="polite"
        aria-label={ariaLabel ?? label}
        className={cn(
          'win-ui',
          'absolute inset-0 flex items-center justify-center overflow-hidden rounded-[inherit]',
          className
        )}
        style={{ zIndex, ...style }}
        {...rest}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-card transition-opacity duration-150 motion-reduce:transition-none"
          style={{
            opacity: overlayOpacity,
            ...(blurValue
              ? {
                  backdropFilter: blurValue,
                  WebkitBackdropFilter: blurValue,
                }
              : {}),
          }}
        />
        <div className="relative z-[1] flex flex-col items-center justify-center gap-2 text-foreground">
          {loader ?? (
            <Spinner
              size="md"
              variant="primary"
              role="presentation"
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    );
  }
);

LoadingOverlay.displayName = 'LoadingOverlay';

export { LoadingOverlay };
export type { LoadingOverlayProps };
