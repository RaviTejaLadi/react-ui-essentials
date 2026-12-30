import React, { useRef, useState } from "react";
import { cn } from "../../utils/cn";

export interface GridBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  dotColor?: string;
  spacing?: number;
  variant?: "dots" | "lines";
}

export const GridBackground: React.FC<GridBackgroundProps> = ({
  dotColor = "var(--win-stroke-strong)",
  spacing = 24,
  variant = "lines",
  style,
  className,
  children,
  ...rest
}) => {
  const bg =
    variant === "dots"
      ? `radial-gradient(${dotColor} 1px, transparent 1px)`
      : `linear-gradient(to right, var(--win-divider) 1px, transparent 1px), linear-gradient(to bottom, var(--win-divider) 1px, transparent 1px)`;

  return (
    <div
      className={cn("relative overflow-hidden rounded-win-md border border-win-stroke bg-win-layer", className)}
      style={{
        backgroundImage: bg,
        backgroundSize: `${spacing}px ${spacing}px`,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
};

export const GridLines: React.FC<GridBackgroundProps> = (props) => (
  <GridBackground variant="lines" {...props} />
);

export interface ContentScrollableProps extends React.HTMLAttributes<HTMLDivElement> {
  maxHeight?: string;
  height?: string;
}

export const ContentScrollable: React.FC<ContentScrollableProps> = ({
  maxHeight = "320px",
  height,
  style,
  className,
  children,
  ...rest
}) => (
  <div
    className={cn("overflow-auto rounded-win-md border border-win-stroke bg-win-layer p-3", className)}
    style={{ maxHeight, height, ...style }}
    {...rest}
  >
    {children}
  </div>
);

export interface SplitterProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  initialSize?: number;
  minSize?: number;
  maxSize?: number;
  left?: React.ReactNode;
  right?: React.ReactNode;
  children?: React.ReactNode;
}

export const Splitter: React.FC<SplitterProps> = ({
  orientation = "horizontal",
  initialSize = 50,
  minSize = 15,
  maxSize = 85,
  left,
  right,
  children,
  className,
  ...rest
}) => {
  const [size, setSize] = useState(initialSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const isHorizontal = orientation === "horizontal";

  const items = React.Children.toArray(children);
  const first = left ?? items[0];
  const second = right ?? items[1];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const onMove = (ev: PointerEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const ratio = isHorizontal
        ? ((ev.clientX - rect.left) / rect.width) * 100
        : ((ev.clientY - rect.top) / rect.height) * 100;
      setSize(Math.max(minSize, Math.min(maxSize, ratio)));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 4;
    if ((isHorizontal && e.key === "ArrowLeft") || (!isHorizontal && e.key === "ArrowUp")) {
      e.preventDefault();
      setSize((s) => Math.max(minSize, s - step));
    } else if ((isHorizontal && e.key === "ArrowRight") || (!isHorizontal && e.key === "ArrowDown")) {
      e.preventDefault();
      setSize((s) => Math.min(maxSize, s + step));
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex h-full min-h-[180px] w-full overflow-hidden rounded-win-md border border-win-stroke bg-win-layer",
        isHorizontal ? "flex-row" : "flex-col",
        className
      )}
      {...rest}
    >
      <div
        className="min-h-0 min-w-0 overflow-auto p-3"
        style={isHorizontal ? { width: `${size}%` } : { height: `${size}%` }}
      >
        {first}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-orientation={isHorizontal ? "vertical" : "horizontal"}
        aria-valuenow={Math.round(size)}
        aria-valuemin={minSize}
        aria-valuemax={maxSize}
        aria-label="Resize panes"
        onPointerDown={handlePointerDown}
        onKeyDown={handleKeyDown}
        className={cn(
          "win-focus-ring group flex shrink-0 items-center justify-center bg-win-divider transition-colors hover:bg-win-accent/40",
          isHorizontal ? "w-1.5 cursor-col-resize" : "h-1.5 cursor-row-resize"
        )}
      >
        <span
          className={cn(
            "rounded-full bg-win-stroke-strong transition-colors group-hover:bg-win-accent",
            isHorizontal ? "h-8 w-0.5" : "h-0.5 w-8"
          )}
        />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto p-3">{second}</div>
    </div>
  );
};
