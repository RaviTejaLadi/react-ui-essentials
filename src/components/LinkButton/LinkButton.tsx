import React, { forwardRef } from "react";
import { type VariantProps } from "class-variance-authority";
import { ChevronLeft, ChevronRight } from "@/internal/icons";
import { buttonVariants } from "../Button/Button";
import { cn } from "../../utils/cn";

export interface LinkButtonProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof buttonVariants> {
  to?: string;
}

export const LinkButton = forwardRef<HTMLAnchorElement, LinkButtonProps>(
  ({ to, href, variant = "default", size = "md", raised, rounded, className, children, ...rest }, ref) => (
    <a
      ref={ref}
      href={href ?? to}
      className={cn(buttonVariants({ variant, size, raised, rounded }), "no-underline", className)}
      {...rest}
    >
      {children}
    </a>
  )
);
LinkButton.displayName = "LinkButton";

export interface LinkBarItem {
  label: React.ReactNode;
  href: string;
  active?: boolean;
  icon?: React.ReactNode;
}

export interface LinkBarProps extends React.HTMLAttributes<HTMLElement> {
  items: LinkBarItem[];
  onItemClick?: (item: LinkBarItem, e: React.MouseEvent<HTMLAnchorElement>) => void;
  showScrollControls?: boolean;
}

export const LinkBar: React.FC<LinkBarProps> = ({
  items,
  onItemClick,
  showScrollControls = false,
  className,
  ...rest
}) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const scroll = (dir: -1 | 1) => {
    scrollRef.current?.scrollBy({ left: dir * 200, behavior: "smooth" });
  };

  return (
    <nav className={cn("flex items-center gap-1", className)} aria-label="Links" {...rest}>
      {showScrollControls && (
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className="win-focus-ring inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-win-sm text-win-text-secondary hover:bg-win-subtle-hover"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}
      <div
        ref={scrollRef}
        className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto rounded-win-md border border-win-stroke bg-win-layer p-1"
      >
        {items.map((item, idx) => (
          <a
            key={`${item.href}-${idx}`}
            href={item.href}
            onClick={(e) => onItemClick?.(item, e)}
            aria-current={item.active ? "page" : undefined}
            className={cn(
              "win-focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-win-sm px-3 py-1.5 text-[13px] font-medium transition-colors",
              item.active
                ? "bg-win-accent-soft text-win-accent"
                : "text-win-text-secondary hover:bg-win-subtle-hover hover:text-win-text"
            )}
          >
            {item.icon && <span className="[&>svg]:h-3.5 [&>svg]:w-3.5">{item.icon}</span>}
            {item.label}
          </a>
        ))}
      </div>
      {showScrollControls && (
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="Scroll right"
          className="win-focus-ring inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-win-sm text-win-text-secondary hover:bg-win-subtle-hover"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </nav>
  );
};
