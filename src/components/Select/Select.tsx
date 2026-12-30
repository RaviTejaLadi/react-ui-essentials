import React, { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "@/internal/icons";
import { cn } from "../../utils/cn";

interface SelectContextValue {
  value?: string;
  label?: string;
  open: boolean;
  listboxId: string;
  disabled: boolean;
  setOpen: (open: boolean) => void;
  selectOption: (value: string, label: string) => void;
  registerLabel: (value: string, label: string) => void;
  getLabel: (value?: string) => string | undefined;
  triggerRef: React.RefObject<HTMLButtonElement>;
  listboxRef: React.RefObject<HTMLDivElement>;
}

const SelectContext = createContext<SelectContextValue | null>(null);

function useSelectContext() {
  const ctx = useContext(SelectContext);
  if (!ctx) throw new Error("Select subcomponents must be used within <Select>");
  return ctx;
}

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  className,
  children,
}) => {
  const [internalValue, setInternalValue] = useState<string | undefined>(defaultValue);
  const [open, setOpenState] = useState(false);
  const labelsRef = useRef<Map<string, string>>(new Map());
  const [, forceTick] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const currentValue = value !== undefined ? value : internalValue;

  const setOpen = (next: boolean) => {
    if (disabled && next) return;
    setOpenState(next);
  };

  const registerLabel = (val: string, lbl: string) => {
    if (labelsRef.current.get(val) !== lbl) {
      labelsRef.current.set(val, lbl);
      forceTick((n) => n + 1);
    }
  };

  const selectOption = (val: string) => {
    if (value === undefined) setInternalValue(val);
    onValueChange?.(val);
    setOpenState(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpenState(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenState(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Focus selected or first option when opened
  useEffect(() => {
    if (!open || !listboxRef.current) return;
    const selected = listboxRef.current.querySelector<HTMLButtonElement>('[role="option"][aria-selected="true"]:not(:disabled)');
    const first = listboxRef.current.querySelector<HTMLButtonElement>('[role="option"]:not(:disabled)');
    (selected ?? first)?.focus();
  }, [open]);

  return (
    <SelectContext.Provider
      value={{
        value: currentValue,
        label: currentValue ? labelsRef.current.get(currentValue) : undefined,
        open,
        listboxId,
        disabled,
        setOpen,
        selectOption,
        registerLabel,
        getLabel: (v) => (v ? labelsRef.current.get(v) : undefined),
        triggerRef,
        listboxRef,
      }}
    >
      <div ref={rootRef} className={cn("font-win relative inline-block w-full", className)}>
        {children}
      </div>
    </SelectContext.Provider>
  );
};

export const SelectTrigger: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement>> = ({
  className,
  children,
  onKeyDown,
  ...rest
}) => {
  const { open, setOpen, listboxId, disabled, triggerRef } = useSelectContext();
  return (
    <button
      ref={triggerRef}
      type="button"
      role="combobox"
      disabled={disabled}
      aria-expanded={open}
      aria-haspopup="listbox"
      aria-controls={listboxId}
      onClick={() => setOpen(!open)}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          setOpen(true);
        }
        onKeyDown?.(e);
      }}
      className={cn(
        "win-control-surface win-focus-ring flex h-9 w-full items-center justify-between gap-2 rounded-win-sm px-3 text-sm text-win-text transition-colors hover:bg-win-control-hover disabled:pointer-events-none disabled:opacity-45",
        className
      )}
      {...rest}
    >
      <span className="min-w-0 flex-1 truncate text-left">{children}</span>
      <ChevronDown
        className={cn("h-4 w-4 shrink-0 text-win-text-secondary transition-transform duration-150", open && "rotate-180")}
        aria-hidden="true"
      />
    </button>
  );
};

export const SelectValue: React.FC<{ placeholder?: string }> = ({ placeholder = "Select an option" }) => {
  const { value, label } = useSelectContext();
  return (
    <span className={cn(!value && "text-win-text-tertiary")}>
      {value ? label ?? value : placeholder}
    </span>
  );
};

export const SelectContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  onKeyDown,
  ...rest
}) => {
  const { open, listboxId, listboxRef } = useSelectContext();
  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      listboxRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)') ?? []
    );
    if (items.length === 0) return;
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(idx + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
    onKeyDown?.(e);
  };

  return (
    <div
      ref={listboxRef}
      id={listboxId}
      role="listbox"
      onKeyDown={handleKeyDown}
      className={cn(
        "win-acrylic animate-win-fade-in absolute left-0 top-full z-50 mt-1 max-h-64 w-full min-w-[180px] overflow-y-auto rounded-win-md border border-win-stroke p-1 shadow-win-flyout",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
};

export const SelectLabel: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div
    className={cn("px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-win-text-tertiary", className)}
    {...rest}
  >
    {children}
  </div>
);

export const SelectSeparator: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...rest }) => (
  <div className={cn("my-1 h-px bg-win-divider", className)} {...rest} />
);

export interface SelectItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
  children: React.ReactNode;
}

export const SelectItem: React.FC<SelectItemProps> = ({
  value,
  disabled = false,
  className,
  children,
  ...rest
}) => {
  const { value: selectedValue, selectOption, registerLabel } = useSelectContext();
  const isSelected = selectedValue === value;
  const textLabel = typeof children === "string" ? children : value;

  useEffect(() => {
    registerLabel(value, textLabel);
  }, [value, textLabel]);

  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      disabled={disabled}
      onClick={() => !disabled && selectOption(value, textLabel)}
      className={cn(
        "win-focus-ring relative flex w-full items-center justify-between gap-2 rounded-win-sm py-1.5 pl-3 pr-2.5 text-left text-[13.5px] transition-colors disabled:pointer-events-none disabled:opacity-40",
        isSelected
          ? "bg-win-subtle-hover font-medium text-win-text before:absolute before:left-0 before:top-1/2 before:h-3.5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-win-accent"
          : "text-win-text hover:bg-win-subtle-hover focus-visible:bg-win-subtle-hover",
        className
      )}
      {...rest}
    >
      <span className="truncate">{children}</span>
      {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-win-accent" aria-hidden="true" />}
    </button>
  );
};
