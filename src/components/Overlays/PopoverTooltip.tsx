import React, { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { cn } from "../../utils/cn";
import type { WinPlacement } from "../../types/common";

interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  contentId: string;
}

const PopoverContext = createContext<PopoverContextValue | null>(null);

export const PopoverTrigger: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  onClick,
  children,
  ...rest
}) => {
  const ctx = useContext(PopoverContext);
  if (!ctx) throw new Error("PopoverTrigger must be used inside <Popover>");
  return (
    <button
      type="button"
      aria-expanded={ctx.open}
      aria-controls={ctx.contentId}
      onClick={(e) => {
        ctx.setOpen(!ctx.open);
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
};

const placementClasses: Record<WinPlacement, string> = {
  bottom: "top-full mt-2",
  top: "bottom-full mb-2",
  right: "left-full top-0 ml-2",
  left: "right-full top-0 mr-2",
};

const alignClasses = {
  start: "left-0",
  center: "left-1/2 -translate-x-1/2",
  end: "right-0",
};

export const PopoverContent: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { placement?: WinPlacement; align?: "start" | "center" | "end" }
> = ({ placement = "bottom", align = "start", className, children, ...rest }) => {
  const ctx = useContext(PopoverContext);
  if (!ctx || !ctx.open) return null;
  return (
    <div
      id={ctx.contentId}
      role="region"
      className={cn(
        "win-acrylic animate-win-fade-in absolute z-50 min-w-[180px] max-w-[calc(100vw-2rem)] rounded-win-md border border-win-stroke p-3.5 text-sm text-win-text shadow-win-flyout",
        placementClasses[placement],
        (placement === "top" || placement === "bottom") && alignClasses[align],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
};

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  position?: string;
  children: React.ReactNode;
  className?: string;
}

export const Popover: React.FC<PopoverProps> & {
  Trigger: typeof PopoverTrigger;
  Content: typeof PopoverContent;
} = ({ open: controlledOpen, defaultOpen = false, onOpenChange, position: _position, children, className }) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const rootRef = useRef<HTMLDivElement>(null);
  const contentId = useId();

  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  return (
    <PopoverContext.Provider value={{ open, setOpen, contentId }}>
      <div ref={rootRef} className={cn("relative inline-block", className)}>
        {children}
      </div>
    </PopoverContext.Provider>
  );
};
Popover.Trigger = PopoverTrigger;
Popover.Content = PopoverContent;

export interface TooltipProps {
  content: React.ReactNode;
  placement?: WinPlacement;
  align?: "start" | "center" | "end";
  children: React.ReactNode;
  className?: string;
}

const tooltipPlacement: Record<WinPlacement, string> = {
  top: "bottom-full mb-1.5",
  bottom: "top-full mt-1.5",
  left: "right-full top-1/2 -translate-y-1/2 mr-1.5",
  right: "left-full top-1/2 -translate-y-1/2 ml-1.5",
};

const tooltipHorizontalAlign: Record<"start" | "center" | "end", string> = {
  start: "left-0",
  center: "left-1/2 -translate-x-1/2",
  end: "right-0",
};

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  placement = "top",
  align = "center",
  children,
  className,
}) => {
  const tipId = useId();
  return (
    <span className={cn("group relative inline-flex", className)} aria-describedby={tipId}>
      {children}
      <span
        id={tipId}
        role="tooltip"
        className={cn(
          "pointer-events-none invisible absolute z-50 whitespace-nowrap rounded-win-sm border border-win-stroke bg-win-solid px-2.5 py-1 text-xs font-medium text-win-text opacity-0 shadow-win-tooltip transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100",
          tooltipPlacement[placement],
          (placement === "top" || placement === "bottom") && tooltipHorizontalAlign[align]
        )}
      >
        {content}
      </span>
    </span>
  );
};
