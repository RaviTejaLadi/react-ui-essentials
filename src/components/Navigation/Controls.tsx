import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ChevronUp, Search, X } from "@/internal/icons";
import { cn } from "../../utils/cn";

export interface SearchBarProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  shortcut?: string;
  onClear?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = "Search...",
  shortcut,
  onClear,
  className,
  ...rest
}) => (
  <div
    className={cn(
      "win-input-surface flex h-8 items-center gap-2 rounded-win-sm px-2.5 text-[13px] text-win-text",
      className
    )}
  >
    <Search className="h-3.5 w-3.5 shrink-0 text-win-text-tertiary" aria-hidden="true" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="min-w-0 flex-1 bg-transparent text-win-text placeholder:text-win-text-tertiary focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      {...rest}
    />
    {value ? (
      <button
        type="button"
        onClick={() => {
          onChange("");
          onClear?.();
        }}
        aria-label="Clear search"
        className="win-focus-ring inline-flex h-5 w-5 items-center justify-center rounded-win-xs text-win-text-tertiary hover:bg-win-subtle-hover hover:text-win-text"
      >
        <X className="h-3 w-3" />
      </button>
    ) : shortcut ? (
      <kbd className="hidden shrink-0 rounded-win-xs border border-win-stroke bg-win-layer-alt px-1.5 py-0.5 font-win-mono text-[10px] font-medium text-win-text-tertiary sm:inline-block">
        {shortcut}
      </kbd>
    ) : null}
  </div>
);

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className,
  ...rest
}) => {
  const pages = Array.from({ length: Math.max(1, totalPages) }, (_, i) => i + 1);
  return (
    <nav aria-label="Pagination" className={cn("inline-flex items-center gap-1 font-win", className)} {...rest}>
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
        className="win-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-win-sm text-win-text-secondary hover:bg-win-subtle-hover disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((p) => {
        const active = p === currentPage;
        return (
          <button
            key={p}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onPageChange(p)}
            className={cn(
              "win-focus-ring inline-flex h-8 min-w-[32px] items-center justify-center rounded-win-sm px-2 text-[13px] transition-colors",
              active
                ? "bg-win-accent font-medium text-win-accent-text"
                : "text-win-text-secondary hover:bg-win-subtle-hover hover:text-win-text"
            )}
          >
            {p}
          </button>
        );
      })}
      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
        className="win-focus-ring inline-flex h-8 w-8 items-center justify-center rounded-win-sm text-win-text-secondary hover:bg-win-subtle-hover disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
};

export interface TreeNode {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  children?: TreeNode[];
}

export interface TreeViewProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "onSelect"> {
  nodes: TreeNode[];
  selectedId?: string;
  onSelect?: (node: TreeNode) => void;
  defaultExpandedIds?: string[];
}

const TreeBranch: React.FC<{
  node: TreeNode;
  depth: number;
  selectedId?: string;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  onSelect?: (node: TreeNode) => void;
}> = ({ node, depth, selectedId, expanded, onToggle, onSelect }) => {
  const hasChildren = Boolean(node.children?.length);
  const isOpen = expanded.has(node.id);
  const isSelected = node.id === selectedId;

  return (
    <li role="treeitem" aria-expanded={hasChildren ? isOpen : undefined} aria-selected={isSelected}>
      <button
        type="button"
        onClick={() => {
          if (hasChildren) onToggle(node.id);
          onSelect?.(node);
        }}
        style={{ paddingLeft: `${depth * 16 + 10}px` }}
        className={cn(
          "win-focus-ring relative flex w-full items-center gap-2 rounded-win-sm py-1.5 pr-2.5 text-left text-[13px] transition-colors",
          isSelected
            ? "bg-win-subtle-hover font-medium text-win-text before:absolute before:left-0 before:top-1/2 before:h-3.5 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-win-accent"
            : "text-win-text-secondary hover:bg-win-subtle-hover hover:text-win-text"
        )}
      >
        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-win-text-tertiary">
          {hasChildren && (
            <ChevronRight className={cn("h-3.5 w-3.5 transition-transform duration-150", isOpen && "rotate-90")} />
          )}
        </span>
        {node.icon && <span className="shrink-0 text-win-text-secondary [&>svg]:h-4 [&>svg]:w-4">{node.icon}</span>}
        <span className="truncate">{node.label}</span>
      </button>
      {hasChildren && isOpen && (
        <ul role="group" className="space-y-0.5">
          {node.children!.map((child) => (
            <TreeBranch
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              expanded={expanded}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

export const TreeView: React.FC<TreeViewProps> = ({
  nodes,
  selectedId,
  onSelect,
  defaultExpandedIds = [],
  className,
  ...rest
}) => {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpandedIds));

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <ul role="tree" className={cn("font-win space-y-0.5", className)} {...rest}>
      {nodes.map((node) => (
        <TreeBranch
          key={node.id}
          node={node}
          depth={0}
          selectedId={selectedId}
          expanded={expanded}
          onToggle={toggle}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
};

export interface ScrollToTopProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  threshold?: number;
}

export const ScrollToTop: React.FC<ScrollToTopProps> = ({ threshold = 240, className, ...rest }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > threshold);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={cn(
        "win-control-surface win-focus-ring animate-win-fade-in fixed bottom-5 right-5 z-40 inline-flex h-9 w-9 items-center justify-center rounded-full text-win-text shadow-win-flyout hover:bg-win-control-hover",
        className
      )}
      {...rest}
    >
      <ChevronUp className="h-4 w-4" />
    </button>
  );
};
