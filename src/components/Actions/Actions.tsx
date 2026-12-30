import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Maximize2, Minimize2 } from "@/internal/icons";
import { buttonVariants } from "../Button/Button";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

export interface SplitButtonOption {
  label: React.ReactNode;
  value: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

export interface SplitButtonProps extends VariantProps<typeof buttonVariants> {
  label: React.ReactNode;
  onClick?: () => void;
  options: SplitButtonOption[];
  disabled?: boolean;
  className?: string;
}

export const SplitButton: React.FC<SplitButtonProps> = ({
  label,
  onClick,
  options,
  variant = "default",
  size = "md",
  disabled = false,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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
    <div ref={rootRef} className={cn("relative inline-flex items-stretch", className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={cn(buttonVariants({ variant, size }), "rounded-r-none")}
      >
        {label}
      </button>
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="More actions"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          buttonVariants({ variant, size }),
          "rounded-l-none border-l border-l-black/15 dark:border-l-white/15 px-2"
        )}
      >
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-150", open && "rotate-180")} />
      </button>
      {open && (
        <div
          role="menu"
          className="win-acrylic animate-win-fade-in absolute right-0 top-full z-50 mt-1.5 min-w-[180px] rounded-win-md border border-win-stroke p-1 shadow-win-flyout"
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="menuitem"
              disabled={opt.disabled}
              onClick={() => {
                setOpen(false);
                opt.onClick?.();
              }}
              className="win-focus-ring flex w-full items-center gap-2 rounded-win-sm px-2.5 py-1.5 text-left text-[13px] text-win-text transition-colors hover:bg-win-subtle-hover disabled:opacity-45"
            >
              {opt.icon && <span className="[&>svg]:h-4 [&>svg]:w-4 text-win-text-secondary">{opt.icon}</span>}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export interface FullScreenToggleProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  targetRef?: React.RefObject<HTMLElement>;
}

export const FullScreenToggle: React.FC<FullScreenToggleProps> = ({
  targetRef,
  className,
  children,
  ...rest
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggle = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        const el = targetRef?.current ?? document.documentElement;
        await el.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen permission errors
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      className={cn(buttonVariants({ variant: "default", size: "sm" }), className)}
      {...rest}
    >
      {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
      {children}
    </button>
  );
};

export interface RippleProps extends React.HTMLAttributes<HTMLDivElement> {
  color?: string;
}

export const Ripple: React.FC<RippleProps> = ({ color, className, onPointerDown, children, ...rest }) => {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number; size: number }>>([]);
  const idRef = React.useRef(0);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const id = ++idRef.current;
    setRipples((prev) => [
      ...prev,
      { id, x: e.clientX - rect.left - size / 2, y: e.clientY - rect.top - size / 2, size },
    ]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 550);
    onPointerDown?.(e);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      className={cn("relative overflow-hidden", className)}
      {...rest}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full animate-win-ripple bg-current"
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
            backgroundColor: color,
          }}
        />
      ))}
    </div>
  );
};
