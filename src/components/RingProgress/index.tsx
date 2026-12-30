import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils';

type RingProgressColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'help'
  | (string & {});

/**
 * Descriptor for a single arc segment in {@link RingProgress}.
 */
interface RingProgressSection {
  /** Percentage value for this segment (`0`–`100`). */
  value: number;
  /** Semantic color token name or any valid CSS color string. */
  color: RingProgressColor;
  /** Optional native hover tooltip rendered via SVG `<title>`. */
  tooltip?: string;
}

/**
 * Props for the {@link RingProgress} circular progress ring.
 */
interface RingProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Ordered array of arc segments drawn clockwise starting at 12 o'clock. */
  sections: RingProgressSection[];
  /** Optional content centered inside the ring. */
  label?: ReactNode;
  /**
   * Outer SVG diameter in pixels.
   * @default 120
   */
  size?: number;
  /**
   * Ring stroke thickness in pixels.
   * @default 12
   */
  thickness?: number;
  /**
   * Applies rounded end caps to arc segments.
   * @default false
   */
  roundCaps?: boolean;
  /**
   * Background track stroke color.
   * @default 'hsl(var(--muted))'
   */
  rootColor?: string;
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
 * Crisp SVG multi-section circular progress ring starting at 12 o'clock,
 * supporting centered labels, rounded caps, tooltips, and semantic Windows Fluent 2 color tokens.
 *
 * @example
 * ```tsx
 * import { RingProgress } from 'win-ui/ring-progress';
 *
 * <RingProgress
 *   size={120}
 *   thickness={12}
 *   roundCaps
 *   sections={[
 *     { value: 45, color: 'primary', tooltip: 'Documents: 45%' },
 *     { value: 25, color: 'success', tooltip: 'Photos: 25%' },
 *   ]}
 *   label={<span className="text-sm font-semibold">70%</span>}
 * />
 * ```
 */
const RingProgress = forwardRef<HTMLDivElement, RingProgressProps>(
  (
    {
      sections,
      label,
      size = 120,
      thickness = 12,
      roundCaps = false,
      rootColor = 'hsl(var(--muted))',
      'aria-label': ariaLabel = 'Progress',
      className,
      style,
      ...rest
    },
    ref
  ) => {
    const safeSize = Math.max(24, size);
    const safeThickness = Math.min(Math.max(1, thickness), safeSize / 2 - 1);
    const radius = (safeSize - safeThickness) / 2;
    const circumference = 2 * Math.PI * radius;
    const center = safeSize / 2;

    let remaining = 100;
    let cumulativeOffset = 0;

    const computedSections = sections.map((section, index) => {
      const clamped = clampPercent(section.value);
      const effectiveValue = Math.min(clamped, remaining);
      remaining = Math.max(0, remaining - effectiveValue);

      const dashLength = (effectiveValue / 100) * circumference;
      const dashOffset = -cumulativeOffset;
      cumulativeOffset += dashLength;

      return {
        index,
        effectiveValue,
        dashLength,
        dashOffset,
        stroke: resolveColor(section.color),
        tooltip: section.tooltip,
      };
    });

    const totalValue = Math.round((100 - remaining) * 100) / 100;

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={totalValue}
        aria-label={ariaLabel}
        style={{ width: `${safeSize}px`, height: `${safeSize}px`, ...style }}
        className={cn(
          'win-ui',
          'relative inline-flex shrink-0 items-center justify-center',
          className
        )}
        {...rest}
      >
        <svg
          width={safeSize}
          height={safeSize}
          viewBox={`0 0 ${safeSize} ${safeSize}`}
          className="h-full w-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={rootColor}
            strokeWidth={safeThickness}
          />
          {computedSections.map((segment) => {
            if (segment.dashLength <= 0) {
              return null;
            }
            return (
              <circle
                key={segment.index}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={segment.stroke}
                strokeWidth={safeThickness}
                strokeDasharray={`${segment.dashLength} ${circumference}`}
                strokeDashoffset={segment.dashOffset}
                strokeLinecap={roundCaps ? 'round' : 'butt'}
                className="transition-[stroke-dasharray,stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
              >
                {segment.tooltip ? <title>{segment.tooltip}</title> : null}
              </circle>
            );
          })}
        </svg>

        {label ? (
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-center"
            style={{ padding: `${safeThickness + 4}px` }}
          >
            {label}
          </div>
        ) : null}
      </div>
    );
  }
);

RingProgress.displayName = 'RingProgress';

export { RingProgress };
export type { RingProgressProps, RingProgressSection, RingProgressColor };
