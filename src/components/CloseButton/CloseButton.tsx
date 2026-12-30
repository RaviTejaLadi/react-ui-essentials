import React, { forwardRef } from "react";
import { X } from "@/internal/icons";
import { cn } from "../../utils/cn";

export interface CloseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "subtle" | "default" | "danger" | "light";
}

const sizeMap = {
  xs: { btn: "h-6 w-6", icon: "h-3 w-3" },
  sm: { btn: "h-7 w-7", icon: "h-3.5 w-3.5" },
  md: { btn: "h-8 w-8", icon: "h-4 w-4" },
  lg: { btn: "h-9 w-9", icon: "h-5 w-5" },
};

const CloseButton = forwardRef<HTMLButtonElement, CloseButtonProps>(
  ({ size = "sm", variant = "subtle", className, "aria-label": ariaLabel = "Close", ...rest }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-label={ariaLabel}
      className={cn(
        "win-focus-ring inline-flex shrink-0 items-center justify-center rounded-win-sm transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40",
        sizeMap[size].btn,
        variant === "subtle" &&
          "text-win-text-secondary hover:bg-win-subtle-hover hover:text-win-text active:bg-win-subtle-active",
        variant === "light" &&
          "text-win-text-secondary hover:bg-win-subtle-hover hover:text-win-text active:bg-win-subtle-active",
        variant === "default" &&
          "win-control-surface text-win-text hover:bg-win-control-hover active:bg-win-control-active",
        variant === "danger" &&
          "text-win-text-secondary hover:bg-win-danger hover:text-white active:brightness-90",
        className
      )}
      {...rest}
    >
      <X className={sizeMap[size].icon} />
    </button>
  )
);

CloseButton.displayName = "CloseButton";

export default CloseButton;
