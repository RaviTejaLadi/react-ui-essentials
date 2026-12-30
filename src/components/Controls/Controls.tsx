import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "@/internal/icons";
import { buttonVariants } from "../Button/Button";
import { cn } from "../../utils/cn";

export interface DropdownItem {
  label: React.ReactNode;
  value: string;
  icon?: React.ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  separatorBefore?: boolean;
  onClick?: () => void;
}

export interface DropdownProps {
  label?: React.ReactNode;
  items: DropdownItem[];
  onSelect?: (item: DropdownItem) => void;
  align?: "left" | "right";
  variant?: "default" | "primary" | "subtle" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Dropdown: React.FC<DropdownProps> = ({
  label = "Options",
  items,
  onSelect,
  align = "left",
  variant = "default",
  size = "md",
  className,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)');
    first?.focus();
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const els = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)') ?? []);
    if (els.length === 0) return;
    const idx = els.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      els[(idx + 1) % els.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      els[(idx - 1 + els.length) % els.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      els[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      els[els.length - 1]?.focus();
    }
  };

  return (
    <div ref={rootRef} className={cn("font-win relative inline-block", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(buttonVariants({ variant, size }))}
      >
        <span>{label}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-150", open && "rotate-180")} />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          onKeyDown={onMenuKeyDown}
          className={cn(
            "win-acrylic animate-win-fade-in absolute top-full z-50 mt-1.5 min-w-[180px] max-w-[calc(100vw-2rem)] rounded-win-md border border-win-stroke p-1 shadow-win-flyout",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {items.map((item) => (
            <React.Fragment key={item.value}>
              {item.separatorBefore && <div className="my-1 h-px bg-win-divider" />}
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                  item.onClick?.();
                  onSelect?.(item);
                }}
                className={cn(
                  "win-focus-ring flex w-full items-center gap-2.5 rounded-win-sm px-2.5 py-1.5 text-left text-[13px] transition-colors disabled:opacity-45",
                  item.danger
                    ? "text-win-danger-text hover:bg-win-danger-bg focus-visible:bg-win-danger-bg"
                    : "text-win-text hover:bg-win-subtle-hover focus-visible:bg-win-subtle-hover"
                )}
              >
                {item.icon && <span className="shrink-0 text-win-text-secondary [&>svg]:h-4 [&>svg]:w-4">{item.icon}</span>}
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.shortcut && (
                  <kbd className="font-win-mono text-[11px] text-win-text-tertiary">{item.shortcut}</kbd>
                )}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};

export interface ChoiceCardProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
}

export const CheckboxCard: React.FC<ChoiceCardProps> = ({
  title,
  description,
  icon,
  checked,
  disabled,
  className,
  ...rest
}) => (
  <label
    className={cn(
      "font-win flex cursor-pointer items-start gap-3 rounded-win-md border p-3.5 transition-all duration-150",
      checked
        ? "border-win-accent bg-win-accent-soft shadow-win-control"
        : "border-win-stroke bg-win-layer hover:border-win-stroke-strong hover:bg-win-solid",
      disabled && "cursor-not-allowed opacity-50",
      className
    )}
  >
    <input type="checkbox" checked={checked} disabled={disabled} className="mt-1 h-4 w-4 accent-win-accent" {...rest} />
    {icon && <span className="mt-0.5 shrink-0 text-win-accent [&>svg]:h-5 [&>svg]:w-5">{icon}</span>}
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-medium text-win-text">{title}</span>
      {description && <span className="mt-0.5 block text-xs text-win-text-secondary">{description}</span>}
    </span>
  </label>
);

export const RadioCard: React.FC<ChoiceCardProps> = ({
  title,
  description,
  icon,
  checked,
  disabled,
  className,
  ...rest
}) => (
  <label
    className={cn(
      "font-win flex cursor-pointer items-start gap-3 rounded-win-md border p-3.5 transition-all duration-150",
      checked
        ? "border-win-accent bg-win-accent-soft shadow-win-control"
        : "border-win-stroke bg-win-layer hover:border-win-stroke-strong hover:bg-win-solid",
      disabled && "cursor-not-allowed opacity-50",
      className
    )}
  >
    <input type="radio" checked={checked} disabled={disabled} className="mt-1 h-4 w-4 accent-win-accent" {...rest} />
    {icon && <span className="mt-0.5 shrink-0 text-win-accent [&>svg]:h-5 [&>svg]:w-5">{icon}</span>}
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-medium text-win-text">{title}</span>
      {description && <span className="mt-0.5 block text-xs text-win-text-secondary">{description}</span>}
    </span>
  </label>
);

export interface RangeProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  showValue?: boolean;
}

export const Range: React.FC<RangeProps> = ({
  label,
  showValue = true,
  value,
  min = 0,
  max = 100,
  className,
  ...rest
}) => (
  <div className={cn("font-win flex w-full flex-col gap-1.5", className)}>
    {(label || showValue) && (
      <div className="flex items-center justify-between text-[13px]">
        <span className="font-medium text-win-text">{label}</span>
        {showValue && <span className="font-win-mono text-xs text-win-text-secondary">{value}</span>}
      </div>
    )}
    <input
      type="range"
      value={value}
      min={min}
      max={max}
      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-win-stroke-strong accent-win-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-win-focus"
      {...rest}
    />
  </div>
);

export interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  swatches?: string[];
  className?: string;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({ value, onChange, label, swatches, className }) => (
  <div className={cn("font-win inline-flex flex-col gap-2", className)}>
    <div className="inline-flex items-center gap-2.5">
      <label className="relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-win-sm border border-win-stroke-strong shadow-win-control">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label ?? "Pick color"}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <span className="h-full w-full" style={{ backgroundColor: value }} />
      </label>
      <div className="flex flex-col">
        {label && <span className="text-xs font-medium text-win-text-secondary">{label}</span>}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="win-input-surface h-7 w-24 rounded-win-sm px-2 font-win-mono text-xs uppercase text-win-text"
        />
      </div>
    </div>
    {swatches && swatches.length > 0 && (
      <div className="flex flex-wrap gap-1.5">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            title={hex}
            aria-label={`Select color ${hex}`}
            onClick={() => onChange(hex)}
            className="win-focus-ring h-5 w-5 rounded-win-xs border border-win-stroke-strong transition-transform hover:scale-110"
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>
    )}
  </div>
);

export interface ColorPaletteGeneratorProps {
  baseColor?: string;
  className?: string;
}

function adjustLightness(hex: string, factor: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) + factor * 255)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) + factor * 255)));
  const b = Math.min(255, Math.max(0, Math.round((num & 255) + factor * 255)));
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

export const ColorPaletteGenerator: React.FC<ColorPaletteGeneratorProps> = ({
  baseColor = "#005fb8",
  className,
}) => {
  const [color, setColor] = useState(baseColor);
  const [copied, setCopied] = useState<string | null>(null);
  const steps = [0.42, 0.3, 0.18, 0.08, 0, -0.1, -0.2, -0.32, -0.44];
  const shades = steps.map((s) => adjustLightness(color, s));

  const copy = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopied(hex);
    window.setTimeout(() => setCopied(null), 1200);
  };

  return (
    <div className={cn("font-win space-y-3 rounded-win-md border border-win-stroke bg-win-layer p-4", className)}>
      <ColorPicker value={color} onChange={setColor} label="Base accent" />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
        {shades.map((hex, i) => (
          <button
            key={`${hex}-${i}`}
            type="button"
            onClick={() => copy(hex)}
            title={`Copy ${hex}`}
            className="win-focus-ring group flex flex-col overflow-hidden rounded-win-sm border border-win-stroke text-left transition-transform hover:-translate-y-0.5"
          >
            <span className="h-12 w-full" style={{ backgroundColor: hex }} />
            <span className="bg-win-solid px-1.5 py-1 font-win-mono text-[10px] uppercase text-win-text-secondary">
              {copied === hex ? "Copied" : hex}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
