import React from "react";
import { ChevronRight } from "@/internal/icons";
import { cn } from "../../utils/cn";

export interface BreadcrumbItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  to?: string;
  href?: string;
  active?: boolean;
  onNavigate?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export const BreadcrumbItem: React.FC<BreadcrumbItemProps> = ({
  to,
  href,
  active = false,
  onNavigate,
  className,
  children,
  ...rest
}) => {
  const linkHref = href ?? to;
  return (
    <li className={cn("inline-flex items-center gap-1.5", className)} {...rest}>
      {linkHref && !active ? (
        <a
          href={linkHref}
          onClick={onNavigate}
          className="win-focus-ring rounded-win-xs px-1 py-0.5 text-win-text-secondary transition-colors hover:bg-win-subtle-hover hover:text-win-text"
        >
          {children}
        </a>
      ) : (
        <span
          aria-current={active ? "page" : undefined}
          className={cn(
            "px-1 py-0.5",
            active ? "font-semibold text-win-text" : "text-win-text-secondary"
          )}
        >
          {children}
        </span>
      )}
    </li>
  );
};

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  size?: "sm" | "md" | "lg";
  separator?: React.ReactNode;
}

export const Breadcrumb: React.FC<BreadcrumbProps> & {
  Item: typeof BreadcrumbItem;
} = ({ size = "md", separator, className, children, ...rest }) => {
  const items = React.Children.toArray(children).filter(Boolean);
  const textSize = size === "sm" ? "text-xs" : size === "lg" ? "text-base" : "text-[13px]";

  return (
    <nav aria-label="Breadcrumb" className={cn("font-win", textSize, className)} {...rest}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((child, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && (
              <li aria-hidden="true" className="inline-flex items-center text-win-text-tertiary">
                {separator ?? <ChevronRight className="h-3.5 w-3.5" />}
              </li>
            )}
            {child}
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
};

Breadcrumb.Item = BreadcrumbItem;
export { Breadcrumb as BreadCrumb };
export default Breadcrumb;
