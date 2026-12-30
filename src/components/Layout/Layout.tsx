import React, { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

const boxVariants = cva("font-win text-win-text transition-colors duration-150", {
  variants: {
    variant: {
      transparent: "bg-transparent",
      surface: "bg-win-layer border border-win-stroke",
      solid: "bg-win-solid border border-win-stroke",
      subtle: "bg-win-layer-alt border border-win-stroke",
      acrylic: "win-acrylic border border-win-stroke",
      accent: "bg-win-accent-soft border border-win-accent-border",
      success: "bg-win-success-bg border border-win-success-border",
      warning: "bg-win-warning-bg border border-win-warning-border",
      danger: "bg-win-danger-bg border border-win-danger-border",
      info: "bg-win-info-bg border border-win-info-border",
      help: "bg-win-help-bg border border-win-help-border",
    },
    shadow: {
      none: "shadow-none",
      sm: "shadow-win-card",
      md: "shadow-win-card-hover",
      lg: "shadow-win-flyout",
    },
    rounded: {
      false: "rounded-none",
      true: "rounded-win-md",
      sm: "rounded-win-sm",
      md: "rounded-win-md",
      lg: "rounded-win-lg",
      full: "rounded-full",
    },
    border: {
      true: "border border-win-stroke",
      false: "",
    },
  },
  defaultVariants: {
    variant: "transparent",
    shadow: "none",
    rounded: false,
    border: false,
  },
});

export interface BoxProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof boxVariants> {
  padding?: string;
  margin?: string;
  width?: string;
  height?: string;
  bgColor?: string;
}

export const Box = forwardRef<HTMLDivElement, BoxProps>(
  (
    {
      variant,
      shadow,
      rounded,
      border,
      padding,
      margin,
      width,
      height,
      bgColor,
      style,
      className,
      children,
      ...rest
    },
    ref
  ) => (
    <div
      ref={ref}
      className={cn(boxVariants({ variant, shadow, rounded, border }), className)}
      style={{
        padding,
        margin,
        width,
        height,
        backgroundColor: bgColor,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  )
);
Box.displayName = "Box";

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: "row" | "column" | "row-reverse" | "column-reverse";
  spacing?: number | string;
  gap?: number | string;
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  justify?: "start" | "center" | "end" | "between" | "around" | "evenly";
  wrap?: boolean;
}

const alignMap = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

const justifyMap = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
};

export const Stack = forwardRef<HTMLDivElement, StackProps>(
  (
    {
      direction = "column",
      spacing,
      gap,
      align,
      justify,
      wrap = false,
      style,
      className,
      children,
      ...rest
    },
    ref
  ) => {
    const resolvedGap = gap ?? spacing ?? "0.75rem";
    return (
      <div
        ref={ref}
        className={cn(
          "flex",
          direction === "row" && "flex-row",
          direction === "column" && "flex-col",
          direction === "row-reverse" && "flex-row-reverse",
          direction === "column-reverse" && "flex-col-reverse",
          align && alignMap[align],
          justify && justifyMap[justify],
          wrap && "flex-wrap",
          className
        )}
        style={{
          gap: typeof resolvedGap === "number" ? `${resolvedGap * 4}px` : resolvedGap,
          ...style,
        }}
        {...rest}
      >
        {children}
      </div>
    );
  }
);
Stack.displayName = "Stack";

export interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: "horizontal" | "vertical";
  label?: React.ReactNode;
  margin?: string;
}

export const Divider = forwardRef<HTMLHRElement, DividerProps>(
  ({ orientation = "horizontal", label, margin, style, className, ...rest }, ref) => {
    if (orientation === "vertical") {
      return (
        <div
          role="separator"
          aria-orientation="vertical"
          className={cn("inline-block w-px self-stretch bg-win-divider", className)}
          style={{ margin, ...style }}
        />
      );
    }

    if (label) {
      return (
        <div
          role="separator"
          className={cn("flex items-center gap-3 text-xs text-win-text-tertiary", className)}
          style={{ margin, ...style }}
        >
          <span className="h-px flex-1 bg-win-divider" />
          <span>{label}</span>
          <span className="h-px flex-1 bg-win-divider" />
        </div>
      );
    }

    return (
      <hr
        ref={ref}
        className={cn("border-0 border-t border-win-divider w-full", className)}
        style={{ margin, ...style }}
        {...rest}
      />
    );
  }
);
Divider.displayName = "Divider";
