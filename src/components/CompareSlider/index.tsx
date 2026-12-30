import React, { forwardRef, useCallback, useRef, useState } from 'react';
import { ChevronsLeftRight, ChevronsUpDown } from "@/internal/icons";
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';

/**
 * Split axis for {@link CompareSlider}.
 */
type CompareSliderOrientation = 'horizontal' | 'vertical';

/**
 * Props for the {@link CompareSlider} component.
 */
interface CompareSliderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Content displayed on the leading (left / top) side of the split. */
  first: React.ReactNode;
  /** Content displayed on the trailing (right / bottom) side of the split. */
  second: React.ReactNode;
  /** Controlled split percentage (`0` to `100`). */
  value?: number;
  /**
   * Uncontrolled initial split percentage (`0` to `100`).
   * @default 50
   */
  defaultValue?: number;
  /** Callback fired with the clamped split percentage when dragged or adjusted via keyboard. */
  onValueChange?: (value: number) => void;
  /**
   * Split orientation.
   * @default 'horizontal'
   */
  orientation?: CompareSliderOrientation;
  /**
   * Keyboard step increment in percentage points.
   * @default 1
   */
  step?: number;
  /**
   * Accessible label announced for the draggable slider handle.
   * @default 'Comparison slider'
   */
  label?: string;
  /** Disables pointer and keyboard interaction. */
  disabled?: boolean;
  /** Optional custom icon rendered inside the handle knob. */
  handleIcon?: React.ReactNode;
}

function clamp(val: number): number {
  return Math.max(0, Math.min(100, val));
}

/**
 * An accessible before/after comparison slider with pointer drag support,
 * full keyboard control (`role="slider"`), and horizontal or vertical orientation.
 *
 * @example
 * ```tsx
 * <CompareSlider
 *   className="h-64 w-full"
 *   first={<img src="/before.jpg" alt="Before" className="h-full w-full object-cover" />}
 *   second={<img src="/after.jpg" alt="After" className="h-full w-full object-cover" />}
 * />
 * ```
 */
const CompareSlider = forwardRef<HTMLDivElement, CompareSliderProps>(
  (
    {
      first,
      second,
      value,
      defaultValue = 50,
      onValueChange,
      orientation = 'horizontal',
      step = 1,
      label = 'Comparison slider',
      disabled = false,
      handleIcon,
      className,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      ...rest
    },
    ref
  ) => {
    const isControlled = value !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState(() =>
      clamp(defaultValue)
    );
    const draggingRef = useRef(false);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergedRef(containerRef, ref);

    const currentValue = clamp(isControlled ? value : uncontrolledValue);
    const isHorizontal = orientation === 'horizontal';

    const commitValue = useCallback(
      (next: number) => {
        const clamped = clamp(next);
        if (!isControlled) {
          setUncontrolledValue(clamped);
        }
        onValueChange?.(clamped);
      },
      [isControlled, onValueChange]
    );

    const updateFromClientCoords = useCallback(
      (clientX: number, clientY: number) => {
        const node = containerRef.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const span = isHorizontal ? rect.width : rect.height;
        if (span <= 0) return;
        const offset = isHorizontal ? clientX - rect.left : clientY - rect.top;
        commitValue((offset / span) * 100);
      },
      [commitValue, isHorizontal]
    );

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(event);
      if (disabled || event.defaultPrevented) return;
      draggingRef.current = true;
      if (typeof event.currentTarget.setPointerCapture === 'function') {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore synthetic pointer events without an active pointer ID.
        }
      }
      updateFromClientCoords(event.clientX, event.clientY);
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (!draggingRef.current || disabled) return;
      updateFromClientCoords(event.clientX, event.clientY);
    };

    const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerUp?.(event);
      if (!draggingRef.current) return;
      draggingRef.current = false;
      if (typeof event.currentTarget.releasePointerCapture === 'function') {
        try {
          event.currentTarget.releasePointerCapture(event.pointerId);
        } catch {
          // Ignore synthetic pointer events without an active pointer ID.
        }
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      const multiplier = event.shiftKey ? 10 : 1;
      const delta = step * multiplier;

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          commitValue(currentValue - delta);
          break;
        case 'ArrowRight':
          event.preventDefault();
          commitValue(currentValue + delta);
          break;
        case 'ArrowUp':
          event.preventDefault();
          commitValue(currentValue + (isHorizontal ? delta : -delta));
          break;
        case 'ArrowDown':
          event.preventDefault();
          commitValue(currentValue + (isHorizontal ? -delta : delta));
          break;
        case 'PageUp':
          event.preventDefault();
          commitValue(currentValue + step * 10);
          break;
        case 'PageDown':
          event.preventDefault();
          commitValue(currentValue - step * 10);
          break;
        case 'Home':
          event.preventDefault();
          commitValue(0);
          break;
        case 'End':
          event.preventDefault();
          commitValue(100);
          break;
        default:
          break;
      }
    };

    const clipPath = isHorizontal
      ? `inset(0 ${100 - currentValue}% 0 0)`
      : `inset(0 0 ${100 - currentValue}% 0)`;

    return (
      <div
        ref={mergedRef}
        className={cn(
          'win-ui',
          'relative select-none overflow-hidden rounded-xl border border-border/80 bg-muted shadow-win-xs',
          isHorizontal ? 'cursor-ew-resize' : 'cursor-ns-resize',
          disabled && 'cursor-not-allowed opacity-60',
          className
        )}
        style={{ touchAction: 'none', ...rest.style }}
        data-orientation={orientation}
        data-disabled={disabled ? 'true' : undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        {...rest}
      >
        <div className="pointer-events-none h-full w-full">{second}</div>
        <div
          className="pointer-events-none absolute inset-0"
          style={{ clipPath }}
        >
          {first}
        </div>
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute bg-white/95 shadow-[0_0_8px_rgba(0,0,0,0.35)]',
            isHorizontal ? 'inset-y-0 w-0.5' : 'inset-x-0 h-0.5'
          )}
          style={
            isHorizontal
              ? { left: `${currentValue}%`, transform: 'translateX(-50%)' }
              : { top: `${currentValue}%`, transform: 'translateY(-50%)' }
          }
        />
        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-orientation={orientation}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(currentValue)}
          aria-disabled={disabled || undefined}
          onKeyDown={handleKeyDown}
          className={cn(
            'absolute z-10 flex h-8 w-8 items-center justify-center rounded-full',
            'border border-black/10 bg-white/92 text-[#1d1d1f] shadow-win-md backdrop-blur-md',
            'transition-transform duration-150 ease-out motion-reduce:transition-none',
            'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/55',
            !disabled && 'hover:scale-105 active:scale-95'
          )}
          style={
            isHorizontal
              ? {
                  left: `${currentValue}%`,
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                }
              : {
                  left: '50%',
                  top: `${currentValue}%`,
                  transform: 'translate(-50%, -50%)',
                }
          }
        >
          {handleIcon ??
            (isHorizontal ? (
              <ChevronsLeftRight
                className="h-4 w-4"
                strokeWidth={2}
                aria-hidden="true"
              />
            ) : (
              <ChevronsUpDown
                className="h-4 w-4"
                strokeWidth={2}
                aria-hidden="true"
              />
            ))}
        </div>
      </div>
    );
  }
);

CompareSlider.displayName = 'CompareSlider';

export { CompareSlider };
export type { CompareSliderProps, CompareSliderOrientation };
