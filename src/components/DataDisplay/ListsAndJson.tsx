import React, { useState } from "react";
import { Check, Copy } from "@/internal/icons";
import { cn } from "../../utils/cn";

const ListItem: React.FC<React.LiHTMLAttributes<HTMLLIElement>> = ({
  className,
  children,
  ...rest
}) => (
  <li className={cn("text-sm leading-relaxed text-win-text-secondary", className)} {...rest}>
    {children}
  </li>
);

export const UnOrderedList: React.FC<React.HTMLAttributes<HTMLUListElement>> & {
  Item: typeof ListItem;
} = ({ className, children, ...rest }) => (
  <ul className={cn("font-win list-disc space-y-1.5 pl-5 text-win-text-secondary", className)} {...rest}>
    {children}
  </ul>
);
UnOrderedList.Item = ListItem;

export const OrderedList: React.FC<React.OlHTMLAttributes<HTMLOListElement>> & {
  Item: typeof ListItem;
} = ({ className, children, ...rest }) => (
  <ol className={cn("font-win list-decimal space-y-1.5 pl-5 text-win-text-secondary", className)} {...rest}>
    {children}
  </ol>
);
OrderedList.Item = ListItem;

const ListGroupItem: React.FC<React.LiHTMLAttributes<HTMLLIElement> & { active?: boolean }> = ({
  active = false,
  className,
  children,
  ...rest
}) => (
  <li
    className={cn(
      "relative flex items-center justify-between gap-2 px-4 py-2.5 text-sm transition-colors",
      active
        ? "bg-win-accent-soft font-medium text-win-accent before:absolute before:left-0 before:top-1/2 before:h-4 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-win-accent"
        : "text-win-text hover:bg-win-subtle-hover",
      className
    )}
    {...rest}
  >
    {children}
  </li>
);

export const ListGroups: React.FC<React.HTMLAttributes<HTMLUListElement>> & {
  Item: typeof ListGroupItem;
} = ({ className, children, ...rest }) => (
  <ul
    className={cn(
      "font-win divide-y divide-win-divider overflow-hidden rounded-win-md border border-win-stroke bg-win-layer",
      className
    )}
    {...rest}
  >
    {children}
  </ul>
);
ListGroups.Item = ListGroupItem;

export interface JsonViewerProps extends React.HTMLAttributes<HTMLDivElement> {
  data: unknown;
  title?: string;
}

export const JsonViewer: React.FC<JsonViewerProps> = ({ data, title = "JSON", className, ...rest }) => {
  const [copied, setCopied] = useState(false);
  const formatted = JSON.stringify(data, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-win-md border border-win-stroke bg-win-solid font-win-mono text-xs shadow-win-card",
        className
      )}
      {...rest}
    >
      <div className="flex items-center justify-between border-b border-win-divider bg-win-layer-alt px-3.5 py-2 font-win">
        <span className="text-xs font-medium text-win-text-secondary">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="win-focus-ring inline-flex items-center gap-1 rounded-win-sm px-2 py-1 text-xs text-win-text-secondary hover:bg-win-subtle-hover hover:text-win-text"
        >
          {copied ? <Check className="h-3 w-3 text-win-success" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="max-h-96 overflow-auto p-4 leading-relaxed text-win-text">{formatted}</pre>
    </div>
  );
};
