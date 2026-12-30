import {
  forwardRef,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
} from 'react';
import { cn } from '@/utils';

interface AngleSliderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange'
> {
  /** Controlled angle in degrees (0–359). */
  value?: number;
  /** Uncontrolled initial angle. @default 0 */
  defaultValue?: number;
  /** Change callback emitting angle in degrees. */
  onChange?: (value: number) => void;
  /** Diameter in px. @default 72 */
  size?: number;
  /** Formatter for center label. */
  formatLabel?: (value: number) => string;
  /** Disable interaction. @default false */
  disabled?: boolean;
}

/**
 * Interactive circular AngleSlider (0–359°) with pointer drag and ArrowLeft/ArrowRight keyboard support.
 */
const AngleSlider = forwardRef<HTMLDivElement, AngleSliderProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = 0,
      onChange,
      size = 72,
      formatLabel = (v) => `${v}°`,
      disabled = false,
      ...rest
    },
    ref
  ) => {
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const dialRef = useRef<HTMLDivElement | null>(null);
    const dragging = useRef(false);

    const raw = isControlled ? valueProp : internalVal;
    const angle = ((Math.round(raw) % 360) + 360) % 360;

    const updateFromPointer = (clientX: number, clientY: number) => {
      const el = dialRef.current;
      if (!el || disabled) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rad = Math.atan2(clientY - cy, clientX - cx);
      const deg =
        (((Math.round((rad * 180) / Math.PI) + 90) % 360) + 360) % 360;
      if (!isControlled) setInternalVal(deg);
      onChange?.(deg);
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      dragging.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      updateFromPointer(event.clientX, event.clientY);
    };

    return (
      <div
        ref={(node) => {
          dialRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label="Angle"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={angle}
        aria-disabled={disabled || undefined}
        style={{ width: size, height: size }}
        onPointerDown={handlePointerDown}
        onPointerMove={(e) => {
          if (dragging.current) updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          const step = e.shiftKey ? 15 : 1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            const next = (angle + step) % 360;
            if (!isControlled) setInternalVal(next);
            onChange?.(next);
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            const next = (angle - step + 360) % 360;
            if (!isControlled) setInternalVal(next);
            onChange?.(next);
          }
        }}
        className={cn(
          'win-ui',
          'border-border bg-card shadow-win-xs relative inline-flex cursor-pointer items-center justify-center rounded-full border select-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35',
          disabled && 'cursor-not-allowed opacity-45',
          className
        )}
        {...rest}
      >
        <div
          aria-hidden="true"
          style={{ transform: `rotate(${angle}deg)` }}
          className="pointer-events-none absolute inset-0 flex justify-center pt-1.5"
        >
          <span className="bg-primary size-2.5 rounded-full shadow-sm" />
        </div>
        <span className="text-foreground font-mono text-xs font-semibold tabular-nums">
          {formatLabel(angle)}
        </span>
      </div>
    );
  }
);

AngleSlider.displayName = 'AngleSlider';

export { AngleSlider };
export type { AngleSliderProps };
