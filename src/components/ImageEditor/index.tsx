import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
} from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Button } from '../Button';
import { Slider } from '../Slider';

/**
 * Built-in filter preset options for {@link ImageEditor}.
 */
type ImageEditorPreset = 'none' | 'grayscale' | 'sepia';

/**
 * Adjustment and transform state tracked by {@link ImageEditor}.
 */
interface ImageEditorState {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  preset: ImageEditorPreset;
  rotation: number;
  flipX: boolean;
  flipY: boolean;
}

/**
 * Export payload emitted by {@link ImageEditor}'s `onExport` callback.
 */
interface ImageExportResult {
  /** PNG image Blob when supported by the browser runtime. */
  blob: Blob | null;
  /** PNG base64 data URL. */
  dataUrl: string;
  /** Exported pixel width. */
  width: number;
  /** Exported pixel height. */
  height: number;
  /** Editor state snapshot used to render the export. */
  state: ImageEditorState;
}

/**
 * Props for the {@link ImageEditor} component.
 */
interface ImageEditorProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children' | 'onChange'
> {
  /** Source URL of the image to edit. */
  src: string;
  /** Accessible title / alt label for the canvas preview. @default 'Image editor' */
  alt?: string;
  /** Initial adjustment values. */
  defaultState?: Partial<ImageEditorState>;
  /** Cross-origin attribute applied when loading the image for canvas export. */
  crossOrigin?: '' | 'anonymous' | 'use-credentials';
  /** Filename used if `downloadOnExport` is enabled. @default 'edited-image.png' */
  exportFileName?: string;
  /** Automatically triggers a browser download on Export PNG. @default false */
  downloadOnExport?: boolean;
  /** Fired whenever an adjustment slider, preset, or transform changes. */
  onChange?: (state: ImageEditorState) => void;
  /** Fired when the user exports the edited PNG image. */
  onExport?: (result: ImageExportResult) => void;
}

const DEFAULT_EDITOR_STATE: ImageEditorState = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  preset: 'none',
  rotation: 0,
  flipX: false,
  flipY: false,
};

function buildCanvasFilter(state: ImageEditorState): string {
  const parts = [
    `brightness(${state.brightness}%)`,
    `contrast(${state.contrast}%)`,
    `saturate(${state.saturation}%)`,
    `blur(${state.blur}px)`,
  ];
  if (state.preset === 'grayscale') {
    parts.push('grayscale(100%)');
  } else if (state.preset === 'sepia') {
    parts.push('sepia(100%)');
  }
  return parts.join(' ');
}

function renderEditedCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  state: ImageEditorState
) {
  if (typeof canvas.getContext !== 'function') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isQuarterTurn = Math.abs(state.rotation % 180) === 90;
  const srcW = Math.max(1, img.naturalWidth || 640);
  const srcH = Math.max(1, img.naturalHeight || 400);
  canvas.width = isQuarterTurn ? srcH : srcW;
  canvas.height = isQuarterTurn ? srcW : srcH;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  try {
    ctx.filter = buildCanvasFilter(state);
  } catch {
    // Ignore unsupported canvas filter implementations
  }
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((state.rotation * Math.PI) / 180);
  ctx.scale(state.flipX ? -1 : 1, state.flipY ? -1 : 1);
  ctx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);
  ctx.restore();
}

/**
 * Windows Photos-inspired HTML5 Canvas image editor featuring Brightness, Contrast, Saturation,
 * and Blur sliders, Grayscale/Sepia presets, 90° rotation, horizontal/vertical flips, reset,
 * and PNG export emitting both `Blob` and `dataUrl`.
 *
 * @example
 * ```tsx
 * <ImageEditor
 *   src="/photos/studio.jpg"
 *   onExport={({ blob, dataUrl }) => {
 *     console.log(blob, dataUrl);
 *   }}
 * />
 * ```
 */
const ImageEditor = forwardRef<HTMLDivElement, ImageEditorProps>(
  (
    {
      src,
      alt = 'Image editor',
      defaultState,
      crossOrigin = 'anonymous',
      exportFileName = 'edited-image.png',
      downloadOnExport = false,
      onChange,
      onExport,
      className,
      ...rest
    },
    ref
  ) => {
    const titleId = useStableId('win-image-editor-title');
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const imageRef = useRef<HTMLImageElement | null>(null);

    const [state, setState] = useState<ImageEditorState>(() => ({
      ...DEFAULT_EDITOR_STATE,
      ...defaultState,
    }));
    const [imageLoaded, setImageLoaded] = useState(false);
    const [imageError, setImageError] = useState(false);

    const updateState = useCallback(
      (patch: Partial<ImageEditorState>) => {
        setState((prev) => {
          const next = { ...prev, ...patch };
          onChange?.(next);
          return next;
        });
      },
      [onChange]
    );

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
      };
      img.src = src;

      return () => {
        cancelled = true;
      };
    }, [src, crossOrigin]);

    useEffect(() => {
      const canvas = canvasRef.current;
      const img = imageRef.current;
      if (!canvas || !img || !imageLoaded) return;
      renderEditedCanvas(canvas, img, state);
    }, [imageLoaded, state]);

    const handleReset = () => {
      setState(DEFAULT_EDITOR_STATE);
      onChange?.(DEFAULT_EDITOR_STATE);
    };

    const handleExport = () => {
      const canvas = canvasRef.current;
      const width = canvas?.width || 0;
      const height = canvas?.height || 0;
      let dataUrl = '';
      if (canvas && typeof canvas.toDataURL === 'function') {
        try {
          dataUrl = canvas.toDataURL('image/png');
        } catch {
          dataUrl = '';
        }
      }

      const emit = (blob: Blob | null) => {
        onExport?.({ blob, dataUrl, width, height, state });
        if (downloadOnExport && typeof document !== 'undefined') {
          let href = dataUrl;
          let createdUrl: string | null = null;
          if (
            blob &&
            typeof URL !== 'undefined' &&
            typeof URL.createObjectURL === 'function'
          ) {
            createdUrl = URL.createObjectURL(blob);
            href = createdUrl;
          }
          if (href) {
            const link = document.createElement('a');
            link.href = href;
            link.download = exportFileName;
            link.click();
          }
          if (createdUrl && typeof URL.revokeObjectURL === 'function') {
            URL.revokeObjectURL(createdUrl);
          }
        }
      };

      if (canvas && typeof canvas.toBlob === 'function') {
        try {
          canvas.toBlob((blob) => emit(blob), 'image/png');
          return;
        } catch {
          // Fall through
        }
      }
      emit(null);
    };

    return (
      <div
        ref={ref}
        role="region"
        aria-labelledby={titleId}
        className={cn(
          'win-ui',
          'grid w-full min-w-0 overflow-hidden rounded-xl border border-border/80 bg-card text-card-foreground shadow-win-sm md:grid-cols-[minmax(0,1fr)_272px]',
          className
        )}
        {...rest}
      >
        <div className="flex min-h-[260px] min-w-0 flex-col items-center justify-center bg-muted/40 p-4">
          <div className="sr-only" id={titleId}>
            {alt}
          </div>
          {imageError ? (
            <div className="text-sm text-muted-foreground">
              Failed to load image for editing
            </div>
          ) : (
            <div className="relative flex w-full items-center justify-center">
              {!imageLoaded ? (
                <div className="py-12 text-xs text-muted-foreground">
                  Loading image…
                </div>
              ) : null}
              <canvas
                ref={canvasRef}
                aria-label={alt}
                data-filter={buildCanvasFilter(state)}
                data-rotation={state.rotation}
                data-flip-x={state.flipX}
                data-flip-y={state.flipY}
                className={cn(
                  'max-h-[420px] max-w-full rounded-lg border border-border/60 bg-background/60 object-contain shadow-win-xs',
                  !imageLoaded && 'hidden'
                )}
              />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-4 border-t border-border/75 bg-card p-4 md:border-l md:border-t-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[13px] font-semibold tracking-[-0.01em] text-foreground">
              Adjustments
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleReset}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>

          <div className="space-y-3">
            <Slider
              label="Brightness"
              size="sm"
              min={0}
              max={200}
              value={state.brightness}
              showValue
              formatValue={(v) => `${v}%`}
              onValueChange={(brightness) => updateState({ brightness })}
            />
            <Slider
              label="Contrast"
              size="sm"
              min={0}
              max={200}
              value={state.contrast}
              showValue
              formatValue={(v) => `${v}%`}
              onValueChange={(contrast) => updateState({ contrast })}
            />
            <Slider
              label="Saturation"
              size="sm"
              min={0}
              max={200}
              value={state.saturation}
              showValue
              formatValue={(v) => `${v}%`}
              onValueChange={(saturation) => updateState({ saturation })}
            />
            <Slider
              label="Blur"
              size="sm"
              min={0}
              max={20}
              step={0.5}
              value={state.blur}
              showValue
              formatValue={(v) => `${v}px`}
              onValueChange={(blur) => updateState({ blur })}
            />
          </div>

          <div className="space-y-2 border-t border-border/70 pt-3">
            <span className="text-xs font-medium text-muted-foreground">
              Presets
            </span>
            <div
              role="group"
              aria-label="Color filter presets"
              className="grid grid-cols-3 gap-1 rounded-lg border border-border/75 bg-muted/60 p-0.5"
            >
              {(
                [
                  { id: 'none', label: 'Original' },
                  { id: 'grayscale', label: 'Grayscale' },
                  { id: 'sepia', label: 'Sepia' },
                ] as Array<{ id: ImageEditorPreset; label: string }>
              ).map((preset) => {
                const active = state.preset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateState({ preset: preset.id })}
                    className={cn(
                      'cursor-pointer whitespace-nowrap rounded-md px-1.5 py-1 text-xs font-medium transition-colors duration-150',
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

          <div className="space-y-2 border-t border-border/70 pt-3">
            <span className="text-xs font-medium text-muted-foreground">
              Transform
            </span>
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-w-0 flex-1 whitespace-nowrap px-2"
                onClick={() =>
                  updateState({ rotation: (state.rotation + 90) % 360 })
                }
                aria-label="Rotate 90 degrees"
              >
                <RotateCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>90°</span>
              </Button>
              <Button
                type="button"
                variant={state.flipX ? 'primary' : 'outline'}
                size="sm"
                className="min-w-0 flex-1 whitespace-nowrap px-2"
                aria-pressed={state.flipX}
                onClick={() => updateState({ flipX: !state.flipX })}
                aria-label="Flip horizontal"
              >
                <FlipHorizontal2
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Flip H</span>
              </Button>
              <Button
                type="button"
                variant={state.flipY ? 'primary' : 'outline'}
                size="sm"
                className="min-w-0 flex-1 whitespace-nowrap px-2"
                aria-pressed={state.flipY}
                onClick={() => updateState({ flipY: !state.flipY })}
                aria-label="Flip vertical"
              >
                <FlipVertical2
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>Flip V</span>
              </Button>
            </div>
          </div>

          <div className="mt-auto border-t border-border/70 pt-3">
            <Button
              type="button"
              variant="primary"
              size="md"
              block
              disabled={imageError}
              onClick={handleExport}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export PNG</span>
            </Button>
          </div>
        </div>
      </div>
    );
  }
);

ImageEditor.displayName = 'ImageEditor';

export { ImageEditor };
export type {
  ImageEditorProps,
  ImageEditorState,
  ImageEditorPreset,
  ImageExportResult,
};
