import React, { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn, toSafeCssUrl } from '@/utils';

const backgroundImageVariants = cva(
  'relative isolate overflow-hidden bg-cover bg-center bg-no-repeat',
  {
    variants: {
      radius: {
        none: 'rounded-none',
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-lg',
        xl: 'rounded-xl',
        full: 'rounded-full',
      },
    },
    defaultVariants: {
      radius: 'md',
    },
  }
);

/**
 * Corner radius preset for {@link BackgroundImage}.
 */
type BackgroundImageRadius = NonNullable<
  VariantProps<typeof backgroundImageVariants>['radius']
>;

/**
 * Props for the {@link BackgroundImage} component.
 */
interface BackgroundImageProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof backgroundImageVariants> {
  /** Image URL safely escaped via {@link toSafeCssUrl}. */
  src?: string;
  /**
   * Corner radius preset applied to the container and overlay layers.
   * @default 'md'
   */
  radius?: BackgroundImageRadius | null;
  /**
   * Optional scrim overlay placed between the background image and children.
   * - `true`: subtle dark scrim (`rgba(0, 0, 0, 0.38)`).
   * - `number`: black scrim with the provided opacity (`0` to `1`).
   * - `string`: custom CSS color or background value.
   */
  overlay?: boolean | number | string;
  /** Optional CSS gradient layer rendered above the image and overlay. */
  gradient?: string;
  /** CSS `background-position` override. */
  backgroundPosition?: React.CSSProperties['backgroundPosition'];
  /** CSS `background-size` override. */
  backgroundSize?: React.CSSProperties['backgroundSize'];
}

function resolveOverlayStyle(
  overlay: BackgroundImageProps['overlay']
): React.CSSProperties | null {
  if (overlay === undefined || overlay === false) return null;
  if (overlay === true) {
    return { backgroundColor: 'rgba(0, 0, 0, 0.38)' };
  }
  if (typeof overlay === 'number') {
    const clamped = Math.max(0, Math.min(1, overlay));
    return { backgroundColor: `rgba(0, 0, 0, ${clamped})` };
  }
  return { background: overlay };
}

/**
 * A CSS `background-image` container with safe URL escaping, radius presets,
 * optional scrim overlay, and gradient layer.
 *
 * Uses CSS stacking isolation so children naturally render above the overlay
 * and gradient without adding an extra wrapper element.
 *
 * @example
 * ```tsx
 * <BackgroundImage
 *   src="/wallpaper.jpg"
 *   radius="xl"
 *   gradient="linear-gradient(to top, rgba(0,0,0,0.65), transparent)"
 *   className="flex h-48 items-end p-5 text-white"
 * >
 *   <span>Sequoia</span>
 * </BackgroundImage>
 * ```
 */
const BackgroundImage = forwardRef<HTMLDivElement, BackgroundImageProps>(
  (
    {
      src,
      radius = 'md',
      overlay,
      gradient,
      backgroundPosition,
      backgroundSize,
      className,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const overlayStyle = resolveOverlayStyle(overlay);
    const computedStyle: React.CSSProperties = {
      ...style,
      ...(src ? { backgroundImage: toSafeCssUrl(src) } : {}),
      ...(backgroundPosition !== undefined ? { backgroundPosition } : {}),
      ...(backgroundSize !== undefined ? { backgroundSize } : {}),
    };

    return (
      <div
        ref={ref}
        className={cn(
          'win-ui',
          backgroundImageVariants({ radius }),
          className
        )}
        style={computedStyle}
        {...rest}
      >
        {overlayStyle ? (
          <span
            aria-hidden="true"
            data-testid="background-image-overlay"
            className="pointer-events-none absolute inset-0 -z-10"
            style={overlayStyle}
          />
        ) : null}
        {gradient ? (
          <span
            aria-hidden="true"
            data-testid="background-image-gradient"
            className="pointer-events-none absolute inset-0 -z-10"
            style={{ backgroundImage: gradient }}
          />
        ) : null}
        {children}
      </div>
    );
  }
);

BackgroundImage.displayName = 'BackgroundImage';

export { BackgroundImage, backgroundImageVariants };
export type { BackgroundImageProps, BackgroundImageRadius };
