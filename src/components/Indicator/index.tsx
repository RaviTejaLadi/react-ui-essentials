import React, { forwardRef } from 'react';
import { cn, getReadableTextColor } from '@/utils';

/**
 * Corner or edge anchor position for {@link Indicator}.
 */
type IndicatorPosition =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'middle-start'
  | 'middle-center'
  | 'middle-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end';

/**
 * Semantic color preset or arbitrary CSS color value for {@link Indicator}.
 */
type IndicatorColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'help'
  | 'dark'
  | 'light'
  | (string & {});

/**
 * Preset size or explicit pixel diameter for dot indicators.
 */
type IndicatorSize = 'xs' | 'sm' | 'md' | 'lg' | number;

/**
 * Props for the {@link Indicator} component.
 */
interface IndicatorProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Anchor position relative to the wrapped child element.
   * @default 'top-end'
   */
  position?: IndicatorPosition;
  /**
   * Offset in pixels pulling the badge inward toward the child center.
   * Negative values push it outward.
   * @default 0
   */
  offset?: number;
  /** Optional count or short badge text. When omitted, renders a compact dot. */
  label?: React.ReactNode;
  /**
   * Displays a pulsing ring animation respecting `prefers-reduced-motion`.
   * @default false
   */
  processing?: boolean;
  /** Hides the indicator while keeping the wrapped child visible. */
  disabled?: boolean;
  /**
   * Semantic token name or custom CSS color.
   * @default 'danger'
   */
  color?: IndicatorColor;
  /**
   * Dot diameter preset or explicit pixel value.
   * @default 'sm'
   */
  size?: IndicatorSize;
  /**
   * Adds a background cutout ring around the indicator.
   * @default true
   */
  withBorder?: boolean;
  /**
   * Renders the wrapper as `inline-flex` instead of `block`.
   * @default true
   */
  inline?: boolean;
  /** Target element to anchor the indicator onto. */
  children: React.ReactNode;
}

const semanticColorClasses: Record<string, string> = {
  primary: 'bg-primary text-primary-foreground',
  secondary: 'bg-secondary text-secondary-foreground',
  success: 'bg-success text-success-foreground',
  danger: 'bg-danger text-danger-foreground',
  warning: 'bg-warning text-warning-foreground',
  info: 'bg-info text-info-foreground',
  help: 'bg-help text-help-foreground',
  dark: 'bg-dark text-dark-foreground',
  light: 'bg-light text-light-foreground',
};

const sizeMap: Record<Exclude<IndicatorSize, number>, number> = {
  xs: 8,
  sm: 10,
  md: 12,
  lg: 16,
};

function getAnchorStyle(
  position: IndicatorPosition,
  offset: number
): React.CSSProperties {
  const [vertical, horizontal] = position.split('-') as [
    'top' | 'middle' | 'bottom',
    'start' | 'center' | 'end',
  ];

  const style: React.CSSProperties = {};
  let tx = '0';
  let ty = '0';

  if (vertical === 'top') {
    style.top = `${offset}px`;
    ty = '-50%';
  } else if (vertical === 'middle') {
    style.top = '50%';
    ty = '-50%';
  } else {
    style.bottom = `${offset}px`;
    ty = '50%';
  }

  if (horizontal === 'start') {
    style.insetInlineStart = `${offset}px`;
    tx = '-50%';
  } else if (horizontal === 'center') {
    style.left = '50%';
    tx = '-50%';
  } else {
    style.insetInlineEnd = `${offset}px`;
    tx = '50%';
  }

  style.transform = `translate(${tx}, ${ty})`;
  return style;
}

/**
 * Anchors a notification dot or count badge to any corner or edge of its child element.
 * Respects `prefers-reduced-motion` when `processing` is enabled.
 *
 * @example
 * ```tsx
 * <Indicator label={3} color="danger" processing>
 *   <Avatar><AvatarFallback>AB</AvatarFallback></Avatar>
 * </Indicator>
 * ```
 */
const Indicator = forwardRef<HTMLDivElement, IndicatorProps>(
  (
    {
      position = 'top-end',
      offset = 0,
      label,
      processing = false,
      disabled = false,
      color = 'danger',
      size = 'sm',
      withBorder = true,
      inline = true,
      className,
      children,
      ...rest
    },
    ref
  ) => {
    const hasLabel = label !== undefined && label !== null && label !== false;
    const isSemantic = Object.prototype.hasOwnProperty.call(
      semanticColorClasses,
      color
    );
    const dotSize = typeof size === 'number' ? size : sizeMap[size];
    const anchorStyle = getAnchorStyle(position, offset);
    const customColorStyle: React.CSSProperties | undefined = isSemantic
      ? undefined
      : {
          backgroundColor: color,
          color: getReadableTextColor(color),
        };

    return (
      <div
        ref={ref}
        className={cn(
          'win-ui',
          'relative shrink-0',
          inline ? 'inline-flex' : 'block',
          className
        )}
        {...rest}
      >
        {children}
        {!disabled ? (
          <span
            data-indicator="true"
            data-position={position}
            data-processing={processing ? 'true' : undefined}
            className={cn(
              'pointer-events-none absolute z-10 inline-flex items-center justify-center rounded-full font-semibold leading-none tabular-nums shadow-win-xs',
              hasLabel ? 'h-[18px] min-w-[18px] px-1.5 text-[10px]' : 'p-0',
              isSemantic && semanticColorClasses[color],
              withBorder && 'ring-2 ring-background'
            )}
            style={{
              ...anchorStyle,
              ...customColorStyle,
              ...(hasLabel
                ? undefined
                : { width: `${dotSize}px`, height: `${dotSize}px` }),
            }}
          >
            {processing ? (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-0 rounded-full opacity-70 motion-safe:animate-ping motion-reduce:hidden',
                  isSemantic && semanticColorClasses[color]
                )}
                style={isSemantic ? undefined : { backgroundColor: color }}
              />
            ) : null}
            {hasLabel ? <span className="relative z-10">{label}</span> : null}
          </span>
        ) : null}
      </div>
    );
  }
);

Indicator.displayName = 'Indicator';

export { Indicator };
export type {
  IndicatorProps,
  IndicatorPosition,
  IndicatorColor,
  IndicatorSize,
};
