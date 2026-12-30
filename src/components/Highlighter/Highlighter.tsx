import React from "react";
import { cn, getReadableTextColor } from "../../utils/cn";

export interface HighlighterProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: string;
  highlightText: string | string[];
  colorsList?: string[];
  variant?: "solid" | "underline" | "pill" | "soft";
  emphasis?: "normal" | "medium" | "bold";
}

export const Highlighter: React.FC<HighlighterProps> = ({
  children,
  highlightText,
  colorsList,
  variant = "soft",
  emphasis = "medium",
  className,
  ...rest
}) => {
  const terms = (Array.isArray(highlightText) ? highlightText : [highlightText])
    .filter((t) => t.trim().length > 0)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  if (terms.length === 0) {
    return (
      <span className={className} {...rest}>
        {children}
      </span>
    );
  }

  const regex = new RegExp(`(${terms.join("|")})`, "gi");
  const parts = children.split(regex);
  const weightClass =
    emphasis === "bold" ? "font-semibold" : emphasis === "medium" ? "font-medium" : "font-normal";

  let colorIdx = 0;
  return (
    <span className={className} {...rest}>
      {parts.map((part, i) => {
        const isMatch = terms.some((term) => new RegExp(`^${term}$`, "i").test(part));
        if (!isMatch) return <React.Fragment key={i}>{part}</React.Fragment>;
        const customColor = colorsList?.[colorIdx++ % colorsList.length];
        return (
          <mark
            key={i}
            className={cn(
              "inline rounded-win-xs px-1 py-0.5 text-win-text transition-colors",
              weightClass,
              variant === "soft" && "bg-win-accent-soft text-win-accent",
              variant === "pill" && "rounded-full bg-win-accent-soft px-2 text-win-accent",
              variant === "underline" && "bg-transparent rounded-none px-0 border-b-2 border-win-accent",
              variant === "solid" && "bg-win-accent text-win-accent-text"
            )}
            style={
              customColor
                ? variant === "underline"
                  ? { borderBottomColor: customColor }
                  : variant === "solid"
                  ? { backgroundColor: customColor, color: getReadableTextColor(customColor) }
                  : { backgroundColor: `${customColor}24`, color: customColor }
                : undefined
            }
          >
            {part}
          </mark>
        );
      })}
    </span>
  );
};

export interface TextHighlighterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const TextHighlighter: React.FC<TextHighlighterProps> & {
  Text: typeof TextHighlighterText;
  Info: typeof TextHighlighterInfo;
} = ({ children, className, ...rest }) => (
  <div className={cn("font-win text-win-text leading-relaxed", className)} {...rest}>
    {children}
  </div>
);

export interface TextHighlighterTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "pill" | "underline" | "soft" | "solid" | "gradient" | "glass";
  color?: string;
  emphasis?: "normal" | "medium" | "bold";
}

export const TextHighlighterText: React.FC<TextHighlighterTextProps> = ({
  children,
  variant = "soft",
  color,
  emphasis = "medium",
  className,
  style,
  ...rest
}) => {
  const customStyle: React.CSSProperties = color
    ? variant === "underline"
      ? { borderBottomColor: color, ...style }
      : variant === "solid"
      ? { backgroundColor: color, color: getReadableTextColor(color), ...style }
      : { backgroundColor: `${color}24`, borderColor: `${color}48`, ...style }
    : { ...style };

  return (
    <span
      className={cn(
        "group relative inline-flex items-center rounded-win-sm px-1.5 py-0.5 align-baseline",
        emphasis === "bold" ? "font-semibold" : emphasis === "medium" ? "font-medium" : "font-normal",
        variant === "soft" && "bg-win-accent-soft text-win-text",
        variant === "pill" && "rounded-full bg-win-accent-soft px-2.5 text-win-accent",
        variant === "underline" && "rounded-none bg-transparent px-0.5 border-b-2 border-win-accent",
        variant === "solid" && "bg-win-accent text-win-accent-text",
        variant === "gradient" && "bg-win-accent-soft border border-win-accent-border text-win-text",
        variant === "glass" && "win-acrylic border border-win-stroke text-win-text",
        className
      )}
      style={customStyle}
      {...rest}
    >
      {children}
    </span>
  );
};

export const TextHighlighterInfo: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  children,
  className,
  ...rest
}) => (
  <span
    role="tooltip"
    className={cn(
      "pointer-events-none invisible absolute bottom-full left-1/2 z-50 mb-2 w-60 -translate-x-1/2 rounded-win-md border border-win-stroke bg-win-flyout p-2.5 text-xs font-normal leading-normal text-win-text-secondary opacity-0 shadow-win-flyout transition-all duration-150 group-hover:visible group-hover:opacity-100",
      className
    )}
    {...rest}
  >
    {children}
  </span>
);

TextHighlighter.Text = TextHighlighterText;
TextHighlighter.Info = TextHighlighterInfo;
