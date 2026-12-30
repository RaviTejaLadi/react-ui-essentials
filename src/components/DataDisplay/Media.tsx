import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw, ZoomIn, ZoomOut } from "@/internal/icons";
import { cn } from "../../utils/cn";

export interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  variant?: "default" | "rounded" | "circle" | "bordered";
  objectFit?: "cover" | "contain" | "fill" | "none";
  imgClassName?: string;
}

export const Image: React.FC<ImageProps> = ({
  variant = "default",
  objectFit = "cover",
  imgClassName,
  className,
  style,
  alt = "",
  ...rest
}) => (
  <img
    alt={alt}
    className={cn(
      "block max-w-full",
      variant === "rounded" && "rounded-win-md",
      variant === "circle" && "rounded-full",
      variant === "bordered" && "rounded-win-md border border-win-stroke p-1 bg-win-layer",
      className,
      imgClassName
    )}
    style={{ objectFit, ...style }}
    {...rest}
  />
);

export interface ImageViewerProps {
  src: string;
  alt?: string;
  className?: string;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({ src, alt = "Image preview", className }) => {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  return (
    <div className={cn("overflow-hidden rounded-win-md border border-win-stroke bg-win-layer", className)}>
      <div className="flex items-center justify-end gap-1 border-b border-win-divider bg-win-layer-alt px-2.5 py-1.5">
        <button
          type="button"
          onClick={() => setScale((s) => Math.max(0.5, Number((s - 0.25).toFixed(2))))}
          aria-label="Zoom out"
          className="win-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-win-sm text-win-text-secondary hover:bg-win-subtle-hover"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <span className="min-w-[44px] text-center font-win-mono text-xs text-win-text-secondary">
          {Math.round(scale * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setScale((s) => Math.min(3, Number((s + 0.25).toFixed(2))))}
          aria-label="Zoom in"
          className="win-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-win-sm text-win-text-secondary hover:bg-win-subtle-hover"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setRotation((r) => (r + 90) % 360)}
          aria-label="Rotate"
          className="win-focus-ring inline-flex h-7 w-7 items-center justify-center rounded-win-sm text-win-text-secondary hover:bg-win-subtle-hover"
        >
          <RotateCw className="h-4 w-4" />
        </button>
      </div>
      <div className="flex max-h-96 items-center justify-center overflow-auto p-6">
        <img
          src={src}
          alt={alt}
          className="max-h-72 transition-transform duration-200 ease-win-decel"
          style={{ transform: `scale(${scale}) rotate(${rotation}deg)` }}
        />
      </div>
    </div>
  );
};

export interface CarouselProps {
  items: React.ReactNode[];
  autoPlay?: boolean;
  intervalMs?: number;
  className?: string;
}

export const Carousel: React.FC<CarouselProps> = ({
  items,
  autoPlay = false,
  intervalMs = 4500,
  className,
}) => {
  const [index, setIndex] = useState(0);
  const count = items.length;

  useEffect(() => {
    if (!autoPlay || count <= 1) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % count), intervalMs);
    return () => window.clearInterval(t);
  }, [autoPlay, count, intervalMs]);

  if (count === 0) return null;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-win-md border border-win-stroke bg-win-layer",
        className
      )}
    >
      <div className="w-full">{items[index]}</div>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => setIndex((i) => (i - 1 + count) % count)}
            className="win-acrylic win-focus-ring absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-win-stroke text-win-text shadow-win-control hover:bg-win-solid"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setIndex((i) => (i + 1) % count)}
            className="win-acrylic win-focus-ring absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-win-stroke text-win-text shadow-win-control hover:bg-win-solid"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="flex items-center justify-center gap-1.5 py-2.5">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "w-5 bg-win-accent" : "w-1.5 bg-win-stroke-strong"
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const TextCarousel: React.FC<{
  items: string[];
  intervalMs?: number;
  className?: string;
}> = ({ items, intervalMs = 3000, className }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % items.length), intervalMs);
    return () => window.clearInterval(t);
  }, [items, intervalMs]);

  return (
    <span className={cn("inline-block font-win font-medium text-win-accent", className)}>
      {items[index] ?? ""}
    </span>
  );
};

export const Audio: React.FC<React.AudioHTMLAttributes<HTMLAudioElement>> = ({ className, controls = true, ...rest }) => (
  <audio controls={controls} className={cn("w-full rounded-win-md", className)} {...rest} />
);

export const Video: React.FC<React.VideoHTMLAttributes<HTMLVideoElement>> = ({ className, controls = true, ...rest }) => (
  <video
    controls={controls}
    className={cn("w-full rounded-win-md border border-win-stroke bg-black", className)}
    {...rest}
  />
);
export { Video as video };
