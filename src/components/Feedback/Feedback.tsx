import React, { createContext, useContext } from "react";
import { Inbox } from "@/internal/icons";
import { cn } from "../../utils/cn";

const ringSizeMap = {
  xs: "h-4 w-4",
  sm: "h-5 w-5",
  md: "h-7 w-7",
  lg: "h-10 w-10",
  xl: "h-12 w-12",
};

const ringColorMap = {
  accent: "text-win-accent",
  primary: "text-win-accent",
  secondary: "text-win-text-secondary",
  success: "text-win-success",
  warning: "text-win-warning",
  danger: "text-win-danger",
  info: "text-win-info",
};

export interface SpinnerProps extends React.SVGAttributes<SVGSVGElement> {
  size?: keyof typeof ringSizeMap;
  variant?: keyof typeof ringColorMap;
  label?: string;
}

/** Windows 11 indeterminate ProgressRing */
export const Spinner: React.FC<SpinnerProps> = ({
  size = "md",
  variant = "accent",
  label = "Loading",
  className,
  ...rest
}) => (
  <svg
    role="status"
    aria-label={label}
    viewBox="0 0 24 24"
    className={cn("animate-win-ring-spin shrink-0", ringSizeMap[size], ringColorMap[variant], className)}
    {...rest}
  >
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2.5" />
    <circle
      cx="12"
      cy="12"
      r="9"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      className="animate-win-ring-dash"
    />
  </svg>
);

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  variant?: "accent" | "success" | "warning" | "danger";
  label?: string;
  showValue?: boolean;
}

/** Windows 11 ProgressBar */
export const Progress: React.FC<ProgressProps> = ({
  value = 0,
  max = 100,
  indeterminate = false,
  variant = "accent",
  label,
  showValue = false,
  className,
  ...rest
}) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const fillColor =
    variant === "success"
      ? "bg-win-success"
      : variant === "warning"
      ? "bg-win-warning"
      : variant === "danger"
      ? "bg-win-danger"
      : "bg-win-accent";

  return (
    <div className={cn("font-win w-full space-y-1.5", className)} {...rest}>
      {(label || (showValue && !indeterminate)) && (
        <div className="flex items-center justify-between text-xs text-win-text-secondary">
          <span>{label}</span>
          {showValue && !indeterminate && <span className="font-win-mono">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? "Progress"}
        aria-valuenow={indeterminate ? undefined : Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
        className="relative h-1.5 w-full overflow-hidden rounded-full bg-win-stroke-strong/50"
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-200 ease-win-decel",
            fillColor,
            indeterminate && "animate-win-progress absolute inset-y-0"
          )}
          style={indeterminate ? undefined : { width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const SkeletonContext = createContext<{ baseColor?: string; circle?: boolean }>({});

export const SkeletonTheme: React.FC<{
  baseColor?: string;
  children: React.ReactNode;
}> = ({ baseColor, children }) => (
  <SkeletonContext.Provider value={{ baseColor }}>{children}</SkeletonContext.Provider>
);

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string | number;
  height?: string | number;
  circle?: boolean;
  count?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = "100%",
  height = "1rem",
  circle = false,
  count = 1,
  style,
  className,
  ...rest
}) => {
  const ctx = useContext(SkeletonContext);
  const items = Array.from({ length: count });

  return (
    <div className={cn(count > 1 && "space-y-2")}>
      {items.map((_, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className={cn(
            "animate-win-shimmer bg-[length:200%_100%]",
            circle ? "rounded-full" : "rounded-win-sm",
            className
          )}
          style={{
            width,
            height,
            backgroundImage: ctx.baseColor
              ? `linear-gradient(90deg, ${ctx.baseColor} 25%, rgba(255,255,255,0.22) 50%, ${ctx.baseColor} 75%)`
              : `linear-gradient(90deg, var(--win-stroke) 25%, var(--win-subtle-hover) 50%, var(--win-stroke) 75%)`,
            ...style,
          }}
          {...rest}
        />
      ))}
    </div>
  );
};

export interface NonIdealStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

export const NonIdealState: React.FC<NonIdealStateProps> = ({
  icon,
  title,
  description,
  action,
  className,
  ...rest
}) => (
  <div
    className={cn(
      "font-win flex flex-col items-center justify-center rounded-win-md border border-dashed border-win-stroke-strong bg-win-layer-alt/50 px-6 py-12 text-center",
      className
    )}
    {...rest}
  >
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-win-accent-soft text-win-accent [&>svg]:h-6 [&>svg]:w-6">
      {icon ?? <Inbox />}
    </div>
    <h3 className="font-win-display text-base font-semibold text-win-text">{title}</h3>
    {description && <p className="mt-1.5 max-w-md text-sm text-win-text-secondary">{description}</p>}
    {action && <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div>}
  </div>
);
