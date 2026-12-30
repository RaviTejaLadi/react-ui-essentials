import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils';

type SemiCircleFillDirection = 'left-to-right' | 'right-to-left';
type SemiCircleLabelPosition = 'center' | 'bottom';
type SemiCircleSegmentColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'help'
  | (string & {});

/**
 * Props for the {@link SemiCircleProgress} 180° semicircular gauge meter.
 */
interface SemiCircleProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Gauge value clamped between `0` and `100`. */
  value: number;
  /**
   * Gauge width in pixels.
   * @default 200
   */
  size?: number;
  /**
   * Stroke width of the arc in pixels.
   * @default 12
   */
  thickness?: number;
  /**
   * Direction in which the filled arc grows across the semicircle.
   * @default 'left-to-right'
   */
  fillDirection?: SemiCircleFillDirection;
  /** Optional label displayed centered inside the arch or below the gauge. */
  label?: ReactNode;
  /**
   * Placement of the optional `label`.
   * @default 'bottom'
   */
  labelPosition?: SemiCircleLabelPosition;
  /**
   * Color of the unfilled background arc segment.
   * @default 'hsl(var(--muted))'
   */
  emptySegmentColor?: string;
  /**
   * Semantic token name or CSS color for the filled progress arc.
   * @default 'primary'
   */
  filledSegmentColor?: SemiCircleSegmentColor;
  /**
   * Applies rounded end caps to both track and progress arcs.
   * @default true
   */
  roundCaps?: boolean;
}

const SEMANTIC_COLORS: Record<string, string> = {
  primary: 'var(--primary)',
  secondary: 'var(--secondary)',
  success: 'var(--success)',
  danger: 'var(--danger)',
  warning: 'var(--warning)',
  info: 'var(--info)',
  help: 'var(--help)',
};

function resolveColor(color: string): string {
  return SEMANTIC_COLORS[color] ?? color;
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/**
 * Crisp SVG 180° semicircular gauge meter supporting left-to-right or right-to-left fill,
 * semantic Windows Fluent 2 color tokens, customizable stroke thickness, and centered or bottom labels.
 *
 * @example
 * ```tsx
 * import { SemiCircleProgress } from 'win-ui/semi-circle-progress';
 *
 * <SemiCircleProgress
 *   value={72}
 *   size={200}
 *   thickness={14}
 *   filledSegmentColor="success"
 *   labelPosition="center"
 *   label={<span className="text-xl font-semibold tabular-nums">72%</span>}
 * />
 * ```
 */
const SemiCircleProgress = forwardRef<HTMLDivElement, SemiCircleProgressProps>(
  (
    {
      value,
      size = 200,
      thickness = 12,
      fillDirection = 'left-to-right',
      label,
      labelPosition = 'bottom',
      emptySegmentColor = 'hsl(var(--muted))',
      filledSegmentColor = 'primary',
      roundCaps = true,
      'aria-label': ariaLabel = 'Progress',
      className,
      style,
      ...rest
    },
    ref
  ) => {
    const safeSize = Math.max(48, size);
    const safeThickness = Math.min(Math.max(1, thickness), safeSize / 2 - 2);
    const radius = (safeSize - safeThickness) / 2;
    const cx = safeSize / 2;
    const cy = safeSize / 2;
    const svgHeight = cy + safeThickness / 2;
    const arcLength = Math.PI * radius;
    const clampedValue = clampPercent(value);
    const dashOffset = arcLength * (1 - clampedValue / 100);

    const pathD =
      fillDirection === 'right-to-left'
        ? `M ${cx + radius} ${cy} A ${radius} ${radius} 0 0 0 ${cx - radius} ${cy}`
        : `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;

    const lineCap = roundCaps ? 'round' : 'butt';

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clampedValue}
        aria-label={ariaLabel}
        style={{ width: `${safeSize}px`, ...style }}
        className={cn(
          'win-ui',
          'inline-flex shrink-0 flex-col items-center',
          className
        )}
        {...rest}
      >
        <div className="relative w-full" style={{ height: `${svgHeight}px` }}>
          <svg
            width={safeSize}
            height={svgHeight}
            viewBox={`0 0 ${safeSize} ${svgHeight}`}
            className="block h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <path
              d={pathD}
              fill="none"
              stroke={emptySegmentColor}
              strokeWidth={safeThickness}
              strokeLinecap={lineCap}
            />
            <path
              d={pathD}
              fill="none"
              stroke={resolveColor(filledSegmentColor)}
              strokeWidth={safeThickness}
              strokeLinecap={lineCap}
              strokeDasharray={arcLength}
              strokeDashoffset={dashOffset}
              strokeOpacity={clampedValue > 0 ? 1 : 0}
              className="transition-[stroke-dashoffset,stroke-opacity] duration-300 ease-out motion-reduce:transition-none"
            />
          </svg>

          {label && labelPosition === 'center' ? (
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center pb-0.5 text-center"
              style={{ paddingInline: `${safeThickness + 4}px` }}
            >
              {label}
            </div>
          ) : null}
        </div>

        {label && labelPosition === 'bottom' ? (
          <div className="mt-1.5 text-center">{label}</div>
        ) : null}
      </div>
    );
  }
);

SemiCircleProgress.displayName = 'SemiCircleProgress';

export { SemiCircleProgress };
export type {
  SemiCircleProgressProps,
  SemiCircleFillDirection,
  SemiCircleLabelPosition,
  SemiCircleSegmentColor,
};
