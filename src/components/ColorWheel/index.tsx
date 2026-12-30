import {
  forwardRef,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
} from 'react';
import { cn } from '@/utils';

interface ColorWheelProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** Controlled hue (0–360) and saturation (0–100). */
  value?: { h: number; s: number };
  /** Uncontrolled initial HS pair. @default { h: 210, s: 80 } */
  defaultValue?: { h: number; s: number };
  /** Callback invoked on pointer or keyboard update. */
  onChange?: (value: { h: number; s: number }) => void;
  /** Wheel diameter in px. @default 160 */
  size?: number;
}

/**
 * Interactive HSL ColorWheel using layered conic & radial gradients for hue/saturation picking.
 */
const ColorWheel = forwardRef<HTMLDivElement, ColorWheelProps>(
  (
    {
      className,
      value: valueProp,
      defaultValue = { h: 210, s: 80 },
      onChange,
      size = 160,
      ...rest
    },
    ref
  ) => {
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const wheelRef = useRef<HTMLDivElement | null>(null);
    const dragging = useRef(false);

    const current = isControlled ? valueProp : internalVal;

    const updateFromPointer = (clientX: number, clientY: number) => {
      const el = wheelRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const r = rect.width / 2;
      const dx = clientX - (rect.left + r);
      const dy = clientY - (rect.top + r);
      const dist = Math.min(r, Math.hypot(dx, dy));
      const h =
        (((Math.round((Math.atan2(dy, dx) * 180) / Math.PI) + 90) % 360) +
          360) %
        360;
      const s = Math.round((dist / r) * 100);
      const next = { h, s };
      if (!isControlled) setInternalVal(next);
      onChange?.(next);
    };

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
      dragging.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      updateFromPointer(event.clientX, event.clientY);
    };

    const rad = ((current.h - 90) * Math.PI) / 180;
    const thumbRadius = (current.s / 100) * (size / 2 - 4);
    const tx = size / 2 + Math.cos(rad) * thumbRadius;
    const ty = size / 2 + Math.sin(rad) * thumbRadius;

    return (
      <div
        ref={(node) => {
          wheelRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        role="group"
        aria-label={`Color wheel, hue ${current.h}°, saturation ${current.s}%`}
        tabIndex={0}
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
          let next = current;
          if (e.key === 'ArrowRight')
            next = { ...current, h: (current.h + 5) % 360 };
          else if (e.key === 'ArrowLeft')
            next = { ...current, h: (current.h - 5 + 360) % 360 };
          else if (e.key === 'ArrowUp')
            next = { ...current, s: Math.min(100, current.s + 5) };
          else if (e.key === 'ArrowDown')
            next = { ...current, s: Math.max(0, current.s - 5) };
          else return;
          e.preventDefault();
          if (!isControlled) setInternalVal(next);
          onChange?.(next);
        }}
        style={{
          width: size,
          height: size,
          background:
            'radial-gradient(circle, #ffffff 0%, rgba(255,255,255,0) 72%), conic-gradient(#ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)',
        }}
        className={cn(
          'win-ui border-border/80 shadow-win-sm relative inline-block cursor-crosshair rounded-full border select-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40',
          className
        )}
        {...rest}
      >
        <span
          aria-hidden="true"
          style={{
            left: tx,
            top: ty,
            backgroundColor: `hsl(${current.h} ${current.s}% 50%)`,
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none absolute size-4 rounded-full border-2 border-white shadow-md"
        />
      </div>
    );
  }
);

ColorWheel.displayName = 'ColorWheel';

export { ColorWheel };
export type { ColorWheelProps };
