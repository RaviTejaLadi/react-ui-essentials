import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Maximize2, Minus, Plus, RotateCcw, ZoomIn } from "@/internal/icons";
import { cn, toSafeCssUrl } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';
import { useStableId } from '@/hooks/useStableId';
import { Button } from '../Button';

/**
 * Interaction mode for {@link ImageZoom}.
 */
type ImageZoomMode = 'lens' | 'zoom' | 'both';

/**
 * Props for the {@link ImageZoom} component.
 */
interface ImageZoomProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /** Image source URL. */
  src: string;
  /** Accessible alternative text for the image. */
  alt: string;
  /**
   * Interaction mode supporting hover lens, click/wheel zoom, or both.
   * @default 'both'
   */
  mode?: ImageZoomMode;
  /** Controlled zoom level. */
  zoom?: number;
  /** Initial zoom level for uncontrolled usage. @default 1 */
  defaultZoom?: number;
  /** Minimum zoom multiplier. @default 1 */
  minZoom?: number;
  /** Maximum zoom multiplier. @default 4 */
  maxZoom?: number;
  /** Incremental zoom step for controls and keyboard shortcuts. @default 0.5 */
  zoomStep?: number;
  /** Target zoom level when clicking the image at base zoom. @default 2 */
  clickZoomLevel?: number;
  /** Magnification multiplier inside the hover lens. @default 2.5 */
  lensZoom?: number;
  /** Diameter of the hover lens in pixels. @default 140 */
  lensSize?: number;
  /** Shows the floating Windows Fluent 2 zoom toolbar. @default true */
  showControls?: boolean;
  /** Enables mouse-wheel zooming on the viewport. @default true */
  wheelZoom?: boolean;
  /** Callback fired whenever zoom level changes. */
  onZoomChange?: (zoom: number) => void;
  /** Additional CSS classes applied to the `<img>` element. */
  imgClassName?: string;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const roundZoom = (value: number) => Math.round(value * 100) / 100;

/**
 * Interactive Windows Preview-inspired image viewer supporting hover lens magnification,
 * click-to-zoom, wheel zoom, drag panning when zoomed, and keyboard controls (`+`, `-`, `0`).
 *
 * @example
 * ```tsx
 * <ImageZoom
 *   src="/photos/tahoe.jpg"
 *   alt="Lake Tahoe shoreline"
 *   mode="both"
 *   maxZoom={4}
 * />
 * ```
 */
const ImageZoom = forwardRef<HTMLDivElement, ImageZoomProps>(
  (
    {
      src,
      alt,
      mode = 'both',
      zoom: controlledZoom,
      defaultZoom = 1,
      minZoom = 1,
      maxZoom = 4,
      zoomStep = 0.5,
      clickZoomLevel = 2,
      lensZoom = 2.5,
      lensSize = 140,
      showControls = true,
      wheelZoom = true,
      onZoomChange,
      onKeyDown,
      className,
      imgClassName,
      'aria-label': ariaLabel,
      ...rest
    },
    ref
  ) => {
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergedRef(viewportRef, ref);
    const statusId = useStableId('win-image-zoom-status');

    const isControlled = controlledZoom !== undefined;
    const [internalZoom, setInternalZoom] = useState(() =>
      clamp(defaultZoom, minZoom, maxZoom)
    );
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [lensPos, setLensPos] = useState<{
      x: number;
      y: number;
      pctX: number;
      pctY: number;
      width: number;
      height: number;
    } | null>(null);
    const [isHovering, setIsHovering] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [hasError, setHasError] = useState(false);

    const dragRef = useRef<{
      pointerId: number;
      startX: number;
      startY: number;
      originX: number;
      originY: number;
      moved: boolean;
    } | null>(null);

    const currentZoom = clamp(
      isControlled ? controlledZoom : internalZoom,
      minZoom,
      maxZoom
    );
    const zoomEnabled = mode === 'zoom' || mode === 'both';
    const lensEnabled = mode === 'lens' || mode === 'both';
    const isZoomed = currentZoom > minZoom;

    const clampPan = useCallback(
      (nextX: number, nextY: number, scale: number) => {
        const el = viewportRef.current;
        if (!el || scale <= 1) return { x: 0, y: 0 };
        const rect = el.getBoundingClientRect();
        const maxOffsetX = Math.max(0, (rect.width * (scale - 1)) / 2);
        const maxOffsetY = Math.max(0, (rect.height * (scale - 1)) / 2);
        return {
          x: clamp(nextX, -maxOffsetX, maxOffsetX),
          y: clamp(nextY, -maxOffsetY, maxOffsetY),
        };
      },
      []
    );

    const updateZoom = useCallback(
      (next: number) => {
        const clamped = roundZoom(clamp(next, minZoom, maxZoom));
        if (!isControlled) {
          setInternalZoom(clamped);
        }
        if (clamped <= minZoom) {
          setPan({ x: 0, y: 0 });
        } else {
          setPan((prev) => clampPan(prev.x, prev.y, clamped));
        }
        onZoomChange?.(clamped);
      },
      [clampPan, isControlled, maxZoom, minZoom, onZoomChange]
    );

    useEffect(() => {
      setHasError(false);
      setPan({ x: 0, y: 0 });
      setLensPos(null);
    }, [src]);

    const handleZoomIn = () => updateZoom(currentZoom + zoomStep);
    const handleZoomOut = () => updateZoom(currentZoom - zoomStep);
    const handleReset = () => {
      updateZoom(minZoom);
      setPan({ x: 0, y: 0 });
    };

    const updateLensFromPointer = (clientX: number, clientY: number) => {
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = clamp(clientX - rect.left, 0, rect.width);
      const y = clamp(clientY - rect.top, 0, rect.height);
      setLensPos({
        x,
        y,
        pctX: (x / rect.width) * 100,
        pctY: (y / rect.height) * 100,
        width: rect.width,
        height: rect.height,
      });
    };

    const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') return;
      setIsHovering(true);
      if (lensEnabled) {
        updateLensFromPointer(e.clientX, e.clientY);
      }
    };

    const handlePointerLeave = () => {
      setIsHovering(false);
      setLensPos(null);
      if (dragRef.current) {
        dragRef.current = null;
        setIsDragging(false);
      }
    };

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!zoomEnabled || e.button !== 0) return;
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: pan.x,
        originY: pan.y,
        moved: false,
      };
      if (isZoomed) {
        setIsDragging(true);
      }
      if (typeof e.currentTarget.setPointerCapture === 'function') {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events in tests
        }
      }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (lensEnabled && !isZoomed && e.pointerType !== 'touch') {
        updateLensFromPointer(e.clientX, e.clientY);
      }
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId || !isZoomed) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        drag.moved = true;
      }
      setPan(clampPan(drag.originX + dx, drag.originY + dy, currentZoom));
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      if (typeof e.currentTarget.releasePointerCapture === 'function') {
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events
        }
      }
      const wasClick = !drag.moved;
      dragRef.current = null;
      setIsDragging(false);

      if (wasClick && zoomEnabled) {
        if (isZoomed) {
          handleReset();
        } else {
          updateZoom(clamp(clickZoomLevel, minZoom, maxZoom));
        }
      }
    };

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
      if (!zoomEnabled || !wheelZoom) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? zoomStep : -zoomStep;
      updateZoom(currentZoom + delta);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      if (!zoomEnabled) return;

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomIn();
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleZoomOut();
      } else if (e.key === '0') {
        e.preventDefault();
        handleReset();
      } else if (isZoomed && e.key === 'ArrowLeft') {
        e.preventDefault();
        setPan((prev) => clampPan(prev.x + 28, prev.y, currentZoom));
      } else if (isZoomed && e.key === 'ArrowRight') {
        e.preventDefault();
        setPan((prev) => clampPan(prev.x - 28, prev.y, currentZoom));
      } else if (isZoomed && e.key === 'ArrowUp') {
        e.preventDefault();
        setPan((prev) => clampPan(prev.x, prev.y + 28, currentZoom));
      } else if (isZoomed && e.key === 'ArrowDown') {
        e.preventDefault();
        setPan((prev) => clampPan(prev.x, prev.y - 28, currentZoom));
      }
    };

    const showLensOverlay =
      lensEnabled && isHovering && !isZoomed && Boolean(lensPos) && !hasError;

    const zoomPercent = Math.round(currentZoom * 100);

    return (
      <div
        ref={mergedRef}
        role="region"
        aria-label={ariaLabel ?? `Zoomable image: ${alt}`}
        aria-describedby={statusId}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        className={cn(
          'win-ui group relative inline-flex w-full min-w-0 select-none flex-col overflow-hidden rounded-xl border border-border/80 bg-muted/40 shadow-win-sm outline-none',
          'focus-visible:ring-[3px] focus-visible:ring-ring/35',
          isZoomed
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : zoomEnabled
              ? 'cursor-zoom-in'
              : 'cursor-crosshair',
          className
        )}
        {...rest}
      >
        <div className="relative h-full w-full overflow-hidden">
          {hasError ? (
            <div className="flex min-h-48 w-full flex-col items-center justify-center gap-2 bg-muted/60 p-6 text-center text-sm text-muted-foreground">
              <Maximize2 className="h-5 w-5 opacity-60" aria-hidden="true" />
              <span>Image unavailable</span>
            </div>
          ) : (
            <img
              src={src}
              alt={alt}
              draggable={false}
              onError={() => setHasError(true)}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${currentZoom})`,
                transformOrigin: 'center center',
              }}
              className={cn(
                'block h-full w-full object-contain',
                isDragging
                  ? 'transition-none'
                  : 'transition-transform duration-150 ease-out motion-reduce:transition-none',
                imgClassName
              )}
            />
          )}

          {showLensOverlay && lensPos ? (
            <div
              data-testid="image-zoom-lens"
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full border-2 border-white/90 bg-card shadow-win-lg ring-1 ring-black/20 dark:border-white/70"
              style={{
                width: `${lensSize}px`,
                height: `${lensSize}px`,
                left: `${lensPos.x - lensSize / 2}px`,
                top: `${lensPos.y - lensSize / 2}px`,
                backgroundImage: toSafeCssUrl(src),
                backgroundRepeat: 'no-repeat',
                backgroundSize: `${lensPos.width * lensZoom}px ${lensPos.height * lensZoom}px`,
                backgroundPosition: `${lensPos.pctX}% ${lensPos.pctY}%`,
              }}
            />
          ) : null}

          {showControls && zoomEnabled && !hasError ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center px-2">
              <div
                data-zoom-controls
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-border/80 bg-card/85 p-1 text-foreground shadow-win-popover backdrop-blur-md dark:bg-card/80"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  rounded
                  onClick={handleZoomOut}
                  disabled={currentZoom <= minZoom}
                  aria-label="Zoom out"
                  className="h-7 w-7 p-0"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <span
                  className="min-w-[3.25rem] px-1 text-center font-mono text-xs font-medium tabular-nums text-foreground"
                  aria-hidden="true"
                >
                  {zoomPercent}%
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  rounded
                  onClick={handleZoomIn}
                  disabled={currentZoom >= maxZoom}
                  aria-label="Zoom in"
                  className="h-7 w-7 p-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
                <div
                  className="mx-0.5 h-4 w-px bg-border/80"
                  aria-hidden="true"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  rounded
                  onClick={handleReset}
                  disabled={
                    currentZoom === minZoom && pan.x === 0 && pan.y === 0
                  }
                  aria-label="Reset zoom"
                  className="h-7 w-7 p-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : null}

          {!isZoomed && lensEnabled && !hasError ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-dark/75 px-2.5 py-1 text-[11px] font-medium text-dark-foreground shadow-win-xs backdrop-blur-sm opacity-90 transition-opacity group-hover:opacity-0"
            >
              <ZoomIn className="h-3 w-3" />
              <span>Hover to magnify</span>
            </div>
          ) : null}
        </div>

        <span id={statusId} className="sr-only" aria-live="polite">
          Zoom level {zoomPercent} percent
        </span>
      </div>
    );
  }
);

ImageZoom.displayName = 'ImageZoom';

export { ImageZoom };
export type { ImageZoomProps, ImageZoomMode };
