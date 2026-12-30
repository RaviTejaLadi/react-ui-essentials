import React, { createContext, useContext, useId } from "react";
import { ChevronDown } from "@/internal/icons";
import { cn } from "../../utils/cn";

interface AccordionContextValue {
  groupName?: string;
  size: "sm" | "md" | "lg";
}

const AccordionContext = createContext<AccordionContextValue>({ size: "md" });

export interface AccordionProps extends React.HTMLAttributes<HTMLDivElement> {
  exclusive?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "flush" | "separated";
}

export interface AccordionItemProps extends Omit<React.DetailsHTMLAttributes<HTMLDetailsElement>, "title"> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
}

const AccordionItem: React.FC<AccordionItemProps> = ({
  title,
  subtitle,
  icon,
  defaultOpen = false,
  open,
  className,
  children,
  ...rest
}) => {
  const { groupName, size } = useContext(AccordionContext);
  const pad = size === "sm" ? "px-3.5 py-2.5" : size === "lg" ? "px-5 py-4" : "px-4 py-3";

  // Supports both shorthand title prop and compound Header/Body children
  if (title !== undefined) {
    return (
      <details
        name={groupName}
        open={open ?? (defaultOpen || undefined)}
        className={cn(
          "win-accordion-item group overflow-hidden rounded-win-md border border-win-stroke bg-win-layer transition-colors",
          className
        )}
        {...rest}
      >
        <summary
          className={cn(
            "win-focus-ring flex cursor-pointer select-none items-center gap-3 font-medium text-win-text transition-colors hover:bg-win-subtle-hover",
            pad
          )}
        >
          {icon && <span className="shrink-0 text-win-text-secondary [&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">{title}</span>
            {subtitle && <span className="block text-xs font-normal text-win-text-secondary">{subtitle}</span>}
          </span>
          <ChevronDown className="win-accordion-chevron h-4 w-4 shrink-0 text-win-text-secondary" aria-hidden="true" />
        </summary>
        <div className={cn("border-t border-win-divider bg-win-layer-alt/50 text-sm text-win-text-secondary", pad)}>
          {children}
        </div>
      </details>
    );
  }

  return (
    <details
      name={groupName}
      open={open ?? (defaultOpen || undefined)}
      className={cn(
        "win-accordion-item group overflow-hidden rounded-win-md border border-win-stroke bg-win-layer transition-colors",
        className
      )}
      {...rest}
    >
      {children}
    </details>
  );
};

const AccordionHeader: React.FC<React.HTMLAttributes<HTMLElement>> = ({
  className,
  children,
  ...rest
}) => {
  const { size } = useContext(AccordionContext);
  const pad = size === "sm" ? "px-3.5 py-2.5" : size === "lg" ? "px-5 py-4" : "px-4 py-3";
  return (
    <summary
      className={cn(
        "win-focus-ring flex cursor-pointer select-none items-center justify-between gap-3 text-sm font-medium text-win-text transition-colors hover:bg-win-subtle-hover",
        pad,
        className
      )}
      {...rest}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2.5">{children}</span>
      <ChevronDown className="win-accordion-chevron h-4 w-4 shrink-0 text-win-text-secondary" aria-hidden="true" />
    </summary>
  );
};

const AccordionBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => {
  const { size } = useContext(AccordionContext);
  const pad = size === "sm" ? "px-3.5 py-2.5" : size === "lg" ? "px-5 py-4" : "px-4 py-3";
  return (
    <div
      className={cn("border-t border-win-divider bg-win-layer-alt/50 text-sm text-win-text-secondary", pad, className)}
      {...rest}
    >
      {children}
    </div>
  );
};

export const Accordion: React.FC<AccordionProps> & {
  Item: typeof AccordionItem;
  Header: typeof AccordionHeader;
  Body: typeof AccordionBody;
} = ({ exclusive = false, size = "md", variant = "separated", className, children, ...rest }) => {
  const autoId = useId();
  return (
    <AccordionContext.Provider value={{ groupName: exclusive ? `win-acc-${autoId}` : undefined, size }}>
      <div
        className={cn(
          "font-win flex flex-col",
          variant === "separated" && "gap-2",
          variant === "default" && "gap-1.5",
          variant === "flush" && "divide-y divide-win-divider overflow-hidden rounded-win-md border border-win-stroke bg-win-layer [&>details]:rounded-none [&>details]:border-0",
          className
        )}
        {...rest}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
};

Accordion.Item = AccordionItem;
Accordion.Header = AccordionHeader;
Accordion.Body = AccordionBody;

export default Accordion;
