import React, { useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "@/internal/icons";
import { cn } from "../../utils/cn";

export interface TabProps {
  label: string;
  value: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const Tab: React.FC<TabProps> = ({ children }) => <>{children}</>;

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  active?: string;
  defaultActive?: string;
  onChange?: (value: string) => void;
  variant?: "pivot" | "segmented" | "boxed";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export const Tabs: React.FC<TabsProps> = ({
  active,
  defaultActive,
  onChange,
  variant = "pivot",
  size = "md",
  className,
  children,
  ...rest
}) => {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tabs = React.Children.toArray(children).filter(
    (child): child is React.ReactElement<TabProps> => React.isValidElement<TabProps>(child)
  );

  const firstEnabled = tabs.find((t) => !t.props.disabled)?.props.value ?? tabs[0]?.props.value ?? "";
  const [internalActive, setInternalActive] = useState<string>(defaultActive ?? firstEnabled);
  const currentActive = active ?? internalActive;

  const selectTab = (value: string) => {
    if (active === undefined) setInternalActive(value);
    onChange?.(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const enabledIndices = tabs
      .map((t, i) => (t.props.disabled ? -1 : i))
      .filter((i) => i !== -1);
    const currentIdx = tabs.findIndex((t) => t.props.value === currentActive);
    const pos = enabledIndices.indexOf(currentIdx);
    if (enabledIndices.length === 0) return;

    let nextIdx = -1;
    if (e.key === "ArrowRight") nextIdx = enabledIndices[(pos + 1) % enabledIndices.length];
    else if (e.key === "ArrowLeft")
      nextIdx = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    else if (e.key === "Home") nextIdx = enabledIndices[0];
    else if (e.key === "End") nextIdx = enabledIndices[enabledIndices.length - 1];

    if (nextIdx !== -1) {
      e.preventDefault();
      const targetTab = tabs[nextIdx];
      selectTab(targetTab.props.value);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const sizeClass =
    size === "sm"
      ? "px-2.5 py-1.5 text-xs"
      : size === "lg"
      ? "px-4 py-2.5 text-sm"
      : "px-3.5 py-2 text-[13px]";

  return (
    <div className={cn("font-win w-full", className)} {...rest}>
      <div
        role="tablist"
        onKeyDown={handleKeyDown}
        className={cn(
          "flex flex-nowrap items-center gap-1 overflow-x-auto",
          variant === "pivot" && "border-b border-win-divider",
          variant === "segmented" &&
            "inline-flex rounded-win-md border border-win-stroke bg-win-layer-alt p-1",
          variant === "boxed" && "gap-1 border-b border-win-stroke"
        )}
      >
        {tabs.map((tab, idx) => {
          const isSelected = tab.props.value === currentActive;
          const tabId = `${baseId}-tab-${tab.props.value}`;
          return (
            <button
              key={tab.props.value}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              disabled={tab.props.disabled}
              onClick={() => !tab.props.disabled && selectTab(tab.props.value)}
              className={cn(
                "win-focus-ring relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-win-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40",
                sizeClass,
                variant === "pivot" && [
                  "rounded-b-none",
                  isSelected
                    ? "text-win-text after:absolute after:inset-x-2 after:bottom-0 after:border-b-[2.5px] after:border-win-accent"
                    : "text-win-text-secondary hover:bg-win-subtle-hover hover:text-win-text",
                ],
                variant === "segmented" && [
                  isSelected
                    ? "bg-win-solid text-win-text shadow-win-control border border-win-stroke"
                    : "border border-transparent text-win-text-secondary hover:text-win-text",
                ],
                variant === "boxed" && [
                  "rounded-b-none border border-b-0",
                  isSelected
                    ? "border-win-stroke bg-win-solid text-win-text -mb-px pb-[9px]"
                    : "border-transparent text-win-text-secondary hover:bg-win-subtle-hover",
                ]
              )}
            >
              {tab.props.leftIcon && (
                <span className="shrink-0 [&>svg]:h-3.5 [&>svg]:w-3.5">{tab.props.leftIcon}</span>
              )}
              <span>{tab.props.label}</span>
              {tab.props.rightIcon && (
                <span className="shrink-0 [&>svg]:h-3.5 [&>svg]:w-3.5">{tab.props.rightIcon}</span>
              )}
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => {
        const isSelected = tab.props.value === currentActive;
        const tabId = `${baseId}-tab-${tab.props.value}`;
        return (
          <div
            key={tab.props.value}
            role="tabpanel"
            aria-labelledby={tabId}
            tabIndex={isSelected ? 0 : undefined}
            hidden={!isSelected}
          >
            {isSelected && <div className={cn("pt-3", tab.props.className)}>{tab.props.children}</div>}
          </div>
        );
      })}
    </div>
  );
};

export interface TabListItem {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface TabListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: TabListItem[];
  value: string;
  onChange: (value: string) => void;
  showArrows?: boolean;
}

export const TabList: React.FC<TabListProps> = ({
  items,
  value,
  onChange,
  showArrows = true,
  className,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: -1 | 1) => ref.current?.scrollBy({ left: dir * 180, behavior: "smooth" });

  return (
    <div className={cn("flex items-center gap-1", className)} {...rest}>
      {showArrows && (
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label="Scroll tabs left"
          className="win-focus-ring inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-win-sm text-win-text-secondary hover:bg-win-subtle-hover"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}
      <div
        ref={ref}
        role="tablist"
        className="flex min-w-0 flex-1 flex-nowrap items-center gap-1 overflow-x-auto border-b border-win-divider"
      >
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              disabled={item.disabled}
              onClick={() => onChange(item.value)}
              className={cn(
                "win-focus-ring relative shrink-0 whitespace-nowrap rounded-t-win-sm px-3.5 py-2 text-[13px] font-medium transition-colors disabled:opacity-40",
                active
                  ? "text-win-text after:absolute after:inset-x-2 after:bottom-0 after:border-b-[2.5px] after:border-win-accent"
                  : "text-win-text-secondary hover:bg-win-subtle-hover hover:text-win-text"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {showArrows && (
        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label="Scroll tabs right"
          className="win-focus-ring inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-win-sm text-win-text-secondary hover:bg-win-subtle-hover"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
