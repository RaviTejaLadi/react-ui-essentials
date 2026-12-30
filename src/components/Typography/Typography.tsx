import React, { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

const textToneVariants = {
  default: "text-win-text",
  primary: "text-win-text",
  secondary: "text-win-text-secondary",
  tertiary: "text-win-text-tertiary",
  accent: "text-win-accent",
  success: "text-win-success-text",
  warning: "text-win-warning-text",
  danger: "text-win-danger-text",
  info: "text-win-info-text",
  help: "text-win-help-text",
  muted: "text-win-text-tertiary",
};

const headingVariants = cva("font-win-display tracking-[-0.015em] text-win-text", {
  variants: {
    size: {
      h1: "text-[28px] leading-[36px] font-semibold",
      h2: "text-[22px] leading-[28px] font-semibold",
      h3: "text-[18px] leading-[24px] font-semibold",
      h4: "text-[16px] leading-[22px] font-semibold",
      h5: "text-[14px] leading-[20px] font-semibold",
      h6: "text-[12px] leading-[16px] font-semibold uppercase tracking-[0.04em]",
    },
    variant: textToneVariants,
  },
  defaultVariants: {
    size: "h2",
    variant: "default",
  },
});

export type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants> {
  type?: HeadingTag;
  as?: HeadingTag;
  italic?: boolean;
  underline?: boolean;
  marked?: boolean;
  strong?: boolean;
}

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  (
    {
      type,
      as,
      size,
      variant = "default",
      italic = false,
      underline = false,
      marked = false,
      strong = false,
      className,
      children,
      ...rest
    },
    ref
  ) => {
    const resolvedTag: HeadingTag = as ?? type ?? size ?? "h2";
    const resolvedSize: HeadingTag = size ?? resolvedTag;
    const Tag = resolvedTag;

    return (
      <Tag
        ref={ref}
        className={cn(
          headingVariants({ size: resolvedSize, variant }),
          italic && "italic",
          underline && "underline underline-offset-4 decoration-win-stroke-strong",
          marked && "bg-win-accent-soft px-1.5 py-0.5 rounded-win-sm",
          strong && "font-bold",
          className
        )}
        {...rest}
      >
        {children}
      </Tag>
    );
  }
);
Heading.displayName = "Heading";

const paragraphVariants = cva("font-win leading-[1.55]", {
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-[13px]",
      md: "text-sm",
      lg: "text-base",
      xl: "text-lg",
    },
    variant: textToneVariants,
  },
  defaultVariants: {
    size: "md",
    variant: "secondary",
  },
});

export interface ParagraphProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof paragraphVariants> {
  type?: "p" | "span" | "div";
  italic?: boolean;
  underline?: boolean;
  marked?: boolean;
  strong?: boolean;
  fontSize?: string;
}

export const Paragraph = forwardRef<HTMLElement, ParagraphProps>(
  (
    {
      type = "p",
      size = "md",
      variant = "secondary",
      italic = false,
      underline = false,
      marked = false,
      strong = false,
      fontSize,
      style,
      className,
      children,
      ...rest
    },
    ref
  ) => {
    const classes = cn(
      paragraphVariants({ size, variant }),
      italic && "italic",
      underline && "underline underline-offset-2",
      marked && "bg-win-accent-soft px-1 rounded-win-xs",
      strong && "font-semibold",
      className
    );
    const mergedStyle = fontSize ? { fontSize, ...style } : style;

    if (type === "span") {
      return (
        <span ref={ref as React.Ref<HTMLSpanElement>} className={classes} style={mergedStyle} {...rest}>
          {children}
        </span>
      );
    }
    if (type === "div") {
      return (
        <div ref={ref as React.Ref<HTMLDivElement>} className={classes} style={mergedStyle} {...rest}>
          {children}
        </div>
      );
    }
    return (
      <p ref={ref as React.Ref<HTMLParagraphElement>} className={classes} style={mergedStyle} {...rest}>
        {children}
      </p>
    );
  }
);
Paragraph.displayName = "Paragraph";

const textVariants = cva("font-win", {
  variants: {
    size: {
      xs: "text-xs",
      sm: "text-[13px]",
      md: "text-sm",
      lg: "text-base",
      xl: "text-lg",
      xxl: "text-xl",
    },
    variant: textToneVariants,
  },
  defaultVariants: {
    size: "md",
    variant: "default",
  },
});

export interface TextProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof textVariants> {
  italic?: boolean;
  underline?: boolean;
  marked?: boolean;
  strong?: boolean;
  fontSize?: string;
  fontWeight?: React.CSSProperties["fontWeight"];
  color?: string;
}

export const Text = forwardRef<HTMLSpanElement, TextProps>(
  (
    {
      size = "md",
      variant = "default",
      italic = false,
      underline = false,
      marked = false,
      strong = false,
      fontSize,
      fontWeight,
      color,
      style,
      className,
      children,
      ...rest
    },
    ref
  ) => (
    <span
      ref={ref}
      className={cn(
        textVariants({ size, variant }),
        italic && "italic",
        underline && "underline underline-offset-2",
        marked && "bg-win-accent-soft px-1 rounded-win-xs",
        strong && "font-semibold",
        className
      )}
      style={{ fontSize, fontWeight, color, ...style }}
      {...rest}
    >
      {children}
    </span>
  )
);
Text.displayName = "Text";
