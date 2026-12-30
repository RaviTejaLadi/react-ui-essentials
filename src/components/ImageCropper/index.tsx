import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Check, RotateCcw, RotateCw } from "@/internal/icons";
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';
import { useStableId } from '@/hooks/useStableId';
import { Button } from '../Button';
import { Slider } from '../Slider';

/**
 * Aspect ratio preset supported by {@link ImageCropper}.
 */
type CropAspectPreset = 'free' | '1:1' | '4:3' | '16:9';

/**
 * Normalized crop rectangle expressed in fractions (`0..1`) of the canvas stage.
 */
interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Payload emitted by {@link ImageCropper}'s `onCrop` callback.
 */
interface CropResult {
  /** Cropped image binary when `canvas.toBlob` is supported by the runtime. */
  blob: Blob | null;
  /** Base64 data URL of the cropped region. */
  dataUrl: string;
  /** Output width in pixels. */
  width: number;
  /** Output height in pixels. */
  height: number;
  /** Normalized crop coordinates at export time. */
  crop: CropArea;
  /** Rotation angle in degrees applied before cropping. */
  rotation: number;
}

/**
 * Props for the {@link ImageCropper} component.
 */
interface ImageCropperProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /** Source URL of the image to crop. */
  src: string;
  /** Accessible description for the image being cropped. @default 'Crop preview' */
  alt?: string;
  /** Initial aspect ratio preset. @default 'free' */
  defaultAspectRatio?: CropAspectPreset;
  /** Output MIME type when exporting via canvas. @default 'image/png' */
  outputType?: 'image/png' | 'image/jpeg' | 'image/webp';
  /** Encoder quality (`0..1`) for lossy output formats. @default 0.92 */
  quality?: number;
  /** Cross-origin attribute applied when loading the image for canvas export. */
  crossOrigin?: '' | 'anonymous' | 'use-credentials';
  /** Label shown on the primary crop button. @default 'Crop image' */
  cropButtonLabel?: string;
  /** Fired when the user applies the crop. */
  onCrop?: (result: CropResult) => void;
  /** Fired whenever image loading fails. */
  onImageError?: () => void;
}

type HandleCorner = 'nw' | 'ne' | 'sw' | 'se';
type DragMode =
  | { type: 'move'; startX: number; startY: number; startCrop: CropArea }
  | {
      type: 'resize';
      corner: HandleCorner;
      startX: number;
      startY: number;
      startCrop: CropArea;
    };

const ASPECT_PRESETS: Array<{
  id: CropAspectPreset;
  label: string;
  ratio: number | null;
}> = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
];

const DEFAULT_CROP: CropArea = { x: 0.1, y: 0.1, width: 0.8, height: 0.8 };
const MIN_CROP_SIZE = 0.12;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function fitCropToRatio(
  crop: CropArea,
  ratio: number | null,
  stageAspect: number
): CropArea {
  if (!ratio || stageAspect <= 0) return crop;
  const normalizedRatio = ratio / stageAspect;
  const cx = crop.x + crop.width / 2;
  const cy = crop.y + crop.height / 2;
  let width = crop.width;
  let height = width / normalizedRatio;
  if (height > 1) {
    height = 1;
    width = height * normalizedRatio;
  }
  if (width > 1) {
    width = 1;
    height = width / normalizedRatio;
  }
  const x = clamp(cx - width / 2, 0, 1 - width);
  const y = clamp(cy - height / 2, 0, 1 - height);
  return { x, y, width, height };
}

function drawTransformedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  rotation: number,
  zoom: number
) {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.save();
  ctx.translate(canvasWidth / 2, canvasHeight / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(zoom, zoom);

  const isQuarterTurn = Math.abs(rotation % 180) === 90;
  const natW = img.naturalWidth || canvasWidth;
  const natH = img.naturalHeight || canvasHeight;
  const targetW = isQuarterTurn ? canvasHeight : canvasWidth;
  const targetH = isQuarterTurn ? canvasWidth : canvasHeight;
  const fitScale = Math.min(targetW / natW, targetH / natH);
  const drawW = natW * fitScale;
  const drawH = natH * fitScale;

  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();
}

/**
 * Interactive HTML5 Canvas image cropper with draggable crop box, corner resize handles,
 * aspect ratio presets (`Free`, `1:1`, `4:3`, `16:9`), zoom slider, rotation controls,
 * and PNG/JPEG/WebP Blob + dataURL export via `onCrop`.
 *
 * @example
 * ```tsx
 * <ImageCropper
 *   src="/photos/avatar.jpg"
 *   defaultAspectRatio="1:1"
 *   onCrop={({ blob, dataUrl }) => {
 *     console.log(blob, dataUrl);
 *   }}
 * />
 * ```
 */
const ImageCropper = forwardRef<HTMLDivElement, ImageCropperProps>(
  (
    {
      src,
      alt = 'Crop preview',
      defaultAspectRatio = 'free',
      outputType = 'image/png',
      quality = 0.92,
      crossOrigin = 'anonymous',
      cropButtonLabel = 'Crop image',
      onCrop,
      onImageError,
      className,
      ...rest
    },
    ref
  ) => {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergedRef(rootRef, ref);
    const stageRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const imageRef = useRef<HTMLImageElement | null>(null);
    const dragRef = useRef<DragMode | null>(null);
    const cropLabelId = useStableId('win-cropper-label');

    const [aspectPreset, setAspectPreset] =
      useState<CropAspectPreset>(defaultAspectRatio);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [crop, setCrop] = useState<CropArea>(DEFAULT_CROP);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [stageSize, setStageSize] = useState({ width: 520, height: 340 });

    const activeRatio =
      ASPECT_PRESETS.find((p) => p.id === aspectPreset)?.ratio ?? null;

    const redrawCanvas = useCallback(() => {
      const canvas = canvasRef.current;
      const img = imageRef.current;
      if (!canvas || !img || !imageLoaded) return;
      if (typeof canvas.getContext !== 'function') return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = Math.max(1, Math.round(stageSize.width));
      canvas.height = Math.max(1, Math.round(stageSize.height));
      drawTransformedImage(
        ctx,
        img,
        canvas.width,
        canvas.height,
        rotation,
        zoom
      );
    }, [imageLoaded, rotation, stageSize.height, stageSize.width, zoom]);

    useEffect(() => {
      if (typeof window === 'undefined' || typeof Image === 'undefined') return;
      let cancelled = false;
      setImageLoaded(false);
      setImageError(false);

      const img = new window.Image();
      if (crossOrigin) {
        img.crossOrigin = crossOrigin;
      }
      img.onload = () => {
        if (cancelled) return;
        imageRef.current = img;
        setImageLoaded(true);
      };
      img.onerror = () => {
        if (cancelled) return;
        imageRef.current = null;
        setImageError(true);
        onImageError?.();
      };
      img.src = src;

      return () => {
        cancelled = true;
      };
    }, [src, crossOrigin, onImageError]);

    useEffect(() => {
      redrawCanvas();
    }, [redrawCanvas]);

    useEffect(() => {
      const stage = stageRef.current;
      if (!stage || typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const w = Math.max(200, Math.round(entry.contentRect.width));
        const h = Math.max(160, Math.round(entry.contentRect.height));
        setStageSize((prev) =>
          prev.width === w && prev.height === h ? prev : { width: w, height: h }
        );
      });
      observer.observe(stage);
      return () => observer.disconnect();
    }, []);

    const handleAspectChange = (preset: CropAspectPreset) => {
      setAspectPreset(preset);
      const ratio = ASPECT_PRESETS.find((p) => p.id === preset)?.ratio ?? null;
      const stageAspect =
        stageSize.height > 0 ? stageSize.width / stageSize.height : 1;
      setCrop((prev) => fitCropToRatio(prev, ratio, stageAspect));
    };

    const handleRotate = (delta: number) => {
      setRotation((prev) => (prev + delta + 360) % 360);
    };

    const handleReset = () => {
      setZoom(1);
      setRotation(0);
      setAspectPreset(defaultAspectRatio);
      const ratio =
        ASPECT_PRESETS.find((p) => p.id === defaultAspectRatio)?.ratio ?? null;
      const stageAspect =
        stageSize.height > 0 ? stageSize.width / stageSize.height : 1;
      setCrop(fitCropToRatio(DEFAULT_CROP, ratio, stageAspect));
    };

    const beginMove = (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      dragRef.current = {
        type: 'move',
        startX: e.clientX,
        startY: e.clientY,
        startCrop: crop,
      };
      if (typeof e.currentTarget.setPointerCapture === 'function') {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events
        }
      }
    };

    const beginResize = (
      corner: HandleCorner,
      e: React.PointerEvent<HTMLDivElement>
    ) => {
      e.stopPropagation();
      dragRef.current = {
        type: 'resize',
        corner,
        startX: e.clientX,
        startY: e.clientY,
        startCrop: crop,
      };
      if (typeof e.currentTarget.setPointerCapture === 'function') {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer events
        }
      }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      const stage = stageRef.current;
      if (!drag || !stage) return;
      const rect = stage.getBoundingClientRect();
      const stageW = rect.width || stageSize.width || 1;
      const stageH = rect.height || stageSize.height || 1;
      const dx = (e.clientX - drag.startX) / stageW;
      const dy = (e.clientY - drag.startY) / stageH;

      if (drag.type === 'move') {
        const nextX = clamp(drag.startCrop.x + dx, 0, 1 - drag.startCrop.width);
        const nextY = clamp(
          drag.startCrop.y + dy,
          0,
          1 - drag.startCrop.height
        );
        setCrop({ ...drag.startCrop, x: nextX, y: nextY });
        return;
      }

      const s = drag.startCrop;
      let left = s.x;
      let right = s.x + s.width;
      let top = s.y;
      let bottom = s.y + s.height;

      if (drag.corner === 'nw' || drag.corner === 'sw') {
        left = clamp(s.x + dx, 0, right - MIN_CROP_SIZE);
      } else {
        right = clamp(s.x + s.width + dx, left + MIN_CROP_SIZE, 1);
      }

      if (drag.corner === 'nw' || drag.corner === 'ne') {
        top = clamp(s.y + dy, 0, bottom - MIN_CROP_SIZE);
      } else {
        bottom = clamp(s.y + s.height + dy, top + MIN_CROP_SIZE, 1);
      }

      let next: CropArea = {
        x: left,
        y: top,
        width: right - left,
        height: bottom - top,
      };

      if (activeRatio) {
        const stageAspect = stageW / stageH;
        const normRatio = activeRatio / stageAspect;
        let width = next.width;
        let height = width / normRatio;
        if (height > 1) {
          height = 1;
          width = height * normRatio;
        }
        const x =
          drag.corner === 'nw' || drag.corner === 'sw'
            ? clamp(right - width, 0, 1 - width)
            : clamp(left, 0, 1 - width);
        const y =
          drag.corner === 'nw' || drag.corner === 'ne'
            ? clamp(bottom - height, 0, 1 - height)
            : clamp(top, 0, 1 - height);
        next = { x, y, width, height };
      }

      setCrop(next);
    };

    const endDrag = () => {
      dragRef.current = null;
    };

    const handleCropKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = e.shiftKey ? 0.05 : 0.02;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCrop((prev) => ({
          ...prev,
          x: clamp(prev.x - step, 0, 1 - prev.width),
        }));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCrop((prev) => ({
          ...prev,
          x: clamp(prev.x + step, 0, 1 - prev.width),
        }));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCrop((prev) => ({
          ...prev,
          y: clamp(prev.y - step, 0, 1 - prev.height),
        }));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCrop((prev) => ({
          ...prev,
          y: clamp(prev.y + step, 0, 1 - prev.height),
        }));
      }
    };

    const handleExportCrop = () => {
      if (typeof document === 'undefined') return;
      const sourceCanvas = canvasRef.current;
      const exportCanvas = document.createElement('canvas');
      const sourceW = sourceCanvas?.width || stageSize.width;
      const sourceH = sourceCanvas?.height || stageSize.height;
      const sx = Math.round(crop.x * sourceW);
      const sy = Math.round(crop.y * sourceH);
      const sw = Math.max(1, Math.round(crop.width * sourceW));
      const sh = Math.max(1, Math.round(crop.height * sourceH));

      exportCanvas.width = sw;
      exportCanvas.height = sh;

      let dataUrl = '';
      if (
        sourceCanvas &&
        typeof exportCanvas.getContext === 'function' &&
        typeof sourceCanvas.getContext === 'function'
      ) {
        const ctx = exportCanvas.getContext('2d');
        if (ctx) {
          try {
            ctx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
          } catch {
            // Safe fallback for tainted or unmocked canvas contexts
          }
        }
      }

      try {
        if (typeof exportCanvas.toDataURL === 'function') {
          dataUrl = exportCanvas.toDataURL(outputType, quality);
        }
      } catch {
        dataUrl = '';
      }

      const emit = (blob: Blob | null) => {
        onCrop?.({
          blob,
          dataUrl,
          width: sw,
          height: sh,
          crop,
          rotation,
        });
      };

      if (typeof exportCanvas.toBlob === 'function') {
        try {
          exportCanvas.toBlob(
            (blob) => {
              emit(blob);
            },
            outputType,
            quality
          );
          return;
        } catch {
          // Fall through to emit null blob
        }
      }
      emit(null);
    };

    return (
      <div
        ref={mergedRef}
        role="region"
        aria-labelledby={cropLabelId}
        className={cn(
          'win-ui flex w-full min-w-0 flex-col gap-3 rounded-xl border border-border/80 bg-card p-3.5 text-card-foreground shadow-win-sm sm:p-4',
          className
        )}
        {...rest}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            id={cropLabelId}
            className="text-[13px] font-semibold tracking-[-0.01em] text-foreground"
          >
            {alt}
          </span>
          <div
            role="group"
            aria-label="Aspect ratio presets"
            className="inline-flex items-center gap-0.5 rounded-lg border border-border/75 bg-muted/60 p-0.5"
          >
            {ASPECT_PRESETS.map((preset) => {
              const active = aspectPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleAspectChange(preset.id)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45',
                    active
                      ? 'bg-card text-foreground shadow-win-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          className="relative aspect-[16/10] w-full min-h-[220px] select-none overflow-hidden rounded-lg border border-border/80 bg-muted/60"
          style={{
            backgroundImage:
              'linear-gradient(45deg, rgba(128,128,128,0.12) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.12) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.12) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.12) 75%)',
            backgroundSize: '16px 16px',
            backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
          }}
        >
          <canvas
            ref={canvasRef}
            aria-label={alt}
            className="block h-full w-full"
          />

          {imageError ? (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/85 text-sm text-muted-foreground">
              Failed to load image for cropping
            </div>
          ) : null}

          {!imageError ? (
            <div
              data-testid="crop-box"
              role="application"
              tabIndex={0}
              aria-label="Crop selection area. Use arrow keys to move."
              onPointerDown={beginMove}
              onKeyDown={handleCropKeyDown}
              className="absolute cursor-move border-2 border-primary shadow-[0_0_0_9999px_rgba(0,0,0,0.48)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              style={{
                left: `${crop.x * 100}%`,
                top: `${crop.y * 100}%`,
                width: `${crop.width * 100}%`,
                height: `${crop.height * 100}%`,
              }}
            >
              {/* Rule-of-thirds guides */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
              >
                {Array.from({ length: 9 }).map((_, idx) => (
                  <span key={idx} className="border border-white/30" />
                ))}
              </div>

              {(
                [
                  {
                    corner: 'nw',
                    cls: '-left-1.5 -top-1.5 cursor-nwse-resize',
                  },
                  {
                    corner: 'ne',
                    cls: '-right-1.5 -top-1.5 cursor-nesw-resize',
                  },
                  {
                    corner: 'sw',
                    cls: '-bottom-1.5 -left-1.5 cursor-nesw-resize',
                  },
                  {
                    corner: 'se',
                    cls: '-bottom-1.5 -right-1.5 cursor-nwse-resize',
                  },
                ] as Array<{ corner: HandleCorner; cls: string }>
              ).map(({ corner, cls }) => (
                <div
                  key={corner}
                  data-crop-handle={corner}
                  aria-hidden="true"
                  onPointerDown={(e) => beginResize(corner, e)}
                  className={cn(
                    'absolute h-3.5 w-3.5 rounded-full border-2 border-primary bg-white shadow-win-xs',
                    cls
                  )}
                />
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-[220px]">
            <Slider
              label="Zoom"
              size="sm"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              showValue
              formatValue={(v) => `${Math.round(v * 100)}%`}
              onValueChange={setZoom}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleRotate(-90)}
              aria-label="Rotate left 90 degrees"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>-90°</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleRotate(90)}
              aria-label="Rotate right 90 degrees"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>+90°</span>
            </Button>
            <span
              className="min-w-[2.75rem] text-center font-mono text-xs tabular-nums text-muted-foreground"
              aria-live="polite"
            >
              {rotation}°
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
            >
              Reset
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={imageError}
              onClick={handleExportCrop}
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{cropButtonLabel}</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }
);

ImageCropper.displayName = 'ImageCropper';

export { ImageCropper };
export type { ImageCropperProps, CropAspectPreset, CropArea, CropResult };
