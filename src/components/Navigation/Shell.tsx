import React from "react";
import { PanelLeftClose, PanelLeftOpen } from "@/internal/icons";
import { cn } from "../../utils/cn";

export interface NavbarProps extends React.HTMLAttributes<HTMLElement> {}

export const Navbar: React.FC<NavbarProps> & {
  Brand: React.FC<React.HTMLAttributes<HTMLDivElement>>;
  Nav: React.FC<React.HTMLAttributes<HTMLElement>>;
  Actions: React.FC<React.HTMLAttributes<HTMLDivElement>>;
} = ({ className, children, ...rest }) => (
  <header
    className={cn(
      "win-acrylic font-win sticky top-0 z-40 flex h-12 w-full items-center justify-between gap-4 border-b border-win-stroke px-4",
      className
    )}
    {...rest}
  >
    {children}
  </header>
);
Navbar.Brand = ({ className, children, ...rest }) => (
  <div className={cn("flex shrink-0 items-center gap-2.5 text-sm font-semibold text-win-text", className)} {...rest}>
    {children}
  </div>
);
Navbar.Nav = ({ className, children, ...rest }) => (
  <nav className={cn("hidden items-center gap-1 md:flex", className)} {...rest}>
    {children}
  </nav>
);
Navbar.Actions = ({ className, children, ...rest }) => (
  <div className={cn("flex shrink-0 items-center gap-2", className)} {...rest}>
    {children}
  </div>
);

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  collapsed?: boolean;
}

const SidebarHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("flex items-center justify-between gap-2 px-3 py-3", className)} {...rest}>
    {children}
  </div>
);

const SidebarContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("min-h-0 flex-1 overflow-y-auto px-2 py-1 space-y-3", className)} {...rest}>
    {children}
  </div>
);

const SidebarFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("border-t border-win-divider px-3 py-2.5", className)} {...rest}>
    {children}
  </div>
);

const SidebarGroup: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("space-y-0.5", className)} {...rest}>
    {children}
  </div>
);

const SidebarGroupLabel: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div
    className={cn(
      "px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-win-text-tertiary",
      className
    )}
    {...rest}
  >
    {children}
  </div>
);

export interface SidebarItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  collapsed?: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  active = false,
  icon,
  badge,
  collapsed = false,
  className,
  children,
  ...rest
}) => (
  <button
    type="button"
    aria-current={active ? "page" : undefined}
    className={cn(
      "win-focus-ring relative flex w-full items-center gap-2.5 rounded-win-sm px-2.5 py-2 text-left text-[13.5px] transition-colors duration-150",
      active
        ? "bg-win-subtle-hover font-medium text-win-text before:absolute before:left-0 before:top-1/2 before:h-4 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-win-accent"
        : "text-win-text-secondary hover:bg-win-subtle-hover hover:text-win-text",
      collapsed && "justify-center px-2",
      className
    )}
    {...rest}
  >
    {icon && (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4",
          active ? "text-win-accent" : "text-win-text-secondary"
        )}
      >
        {icon}
      </span>
    )}
    {!collapsed && <span className="min-w-0 flex-1 truncate">{children}</span>}
    {!collapsed && badge && <span className="shrink-0">{badge}</span>}
  </button>
);

const SidebarTrigger: React.FC<{ collapsed?: boolean; onToggle?: () => void; className?: string }> = ({
  collapsed = false,
  onToggle,
  className,
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
    className={cn(
      "win-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-win-sm text-win-text-secondary transition-colors hover:bg-win-subtle-hover hover:text-win-text",
      className
    )}
  >
    {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
  </button>
);

export const Sidebar: React.FC<SidebarProps> & {
  Header: typeof SidebarHeader;
  Content: typeof SidebarContent;
  Footer: typeof SidebarFooter;
  Group: typeof SidebarGroup;
  GroupLabel: typeof SidebarGroupLabel;
  Item: typeof SidebarItem;
  Trigger: typeof SidebarTrigger;
} = ({ collapsed = false, className, children, ...rest }) => (
  <aside
    className={cn(
      "font-win flex h-full shrink-0 flex-col border-r border-win-stroke bg-win-layer-alt/60 transition-[width] duration-200 ease-win-decel",
      collapsed ? "w-14" : "w-64",
      className
    )}
    {...rest}
  >
    {children}
  </aside>
);

Sidebar.Header = SidebarHeader;
Sidebar.Content = SidebarContent;
Sidebar.Footer = SidebarFooter;
Sidebar.Group = SidebarGroup;
Sidebar.GroupLabel = SidebarGroupLabel;
Sidebar.Item = SidebarItem;
Sidebar.Trigger = SidebarTrigger;
export { Sidebar as SideBar };
