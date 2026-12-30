import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Info, CheckCircle2, AlertTriangle, AlertCircle, HelpCircle } from "@/internal/icons";
import { cn } from "../../utils/cn";

export interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

const SectionHeaderTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  children,
  ...rest
}) => (
  <h2
    className={cn("font-win-display text-[18px] font-semibold tracking-[-0.01em] text-win-text", className)}
    {...rest}
  >
    {children}
  </h2>
);

const SectionHeaderSubtitle: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  className,
  children,
  ...rest
}) => (
  <p className={cn("text-[13px] text-win-text-secondary", className)} {...rest}>
    {children}
  </p>
);

const SectionHeaderActions: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("flex shrink-0 items-center gap-2", className)} {...rest}>
    {children}
  </div>
);

export const SectionHeader: React.FC<SectionHeaderProps> & {
  Title: typeof SectionHeaderTitle;
  Subtitle: typeof SectionHeaderSubtitle;
  Actions: typeof SectionHeaderActions;
} = ({ className, children, ...rest }) => (
  <div
    className={cn("flex flex-wrap items-center justify-between gap-3 border-b border-win-divider pb-3", className)}
    {...rest}
  >
    {children}
  </div>
);
SectionHeader.Title = SectionHeaderTitle;
SectionHeader.Subtitle = SectionHeaderSubtitle;
SectionHeader.Actions = SectionHeaderActions;

const fieldsetVariants = cva("rounded-win-md border p-4 font-win", {
  variants: {
    variant: {
      default: "border-win-stroke bg-win-layer",
      info: "border-win-info-border bg-win-info-bg/50",
      success: "border-win-success-border bg-win-success-bg/50",
      warning: "border-win-warning-border bg-win-warning-bg/50",
      danger: "border-win-danger-border bg-win-danger-bg/50",
      help: "border-win-help-border bg-win-help-bg/50",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export interface FieldsetProps
  extends React.FieldsetHTMLAttributes<HTMLFieldSetElement>,
    VariantProps<typeof fieldsetVariants> {
  width?: string;
}

const FieldsetLegend: React.FC<React.HTMLAttributes<HTMLLegendElement>> = ({
  className,
  children,
  ...rest
}) => (
  <legend
    className={cn("px-2 text-xs font-semibold uppercase tracking-[0.04em] text-win-text-secondary", className)}
    {...rest}
  >
    {children}
  </legend>
);

const FieldsetBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("space-y-2 text-sm text-win-text", className)} {...rest}>
    {children}
  </div>
);

export const Fieldset: React.FC<FieldsetProps> & {
  Legend: typeof FieldsetLegend;
  Body: typeof FieldsetBody;
} = ({ variant, width, style, className, children, ...rest }) => (
  <fieldset className={cn(fieldsetVariants({ variant }), className)} style={{ width, ...style }} {...rest}>
    {children}
  </fieldset>
);
Fieldset.Legend = FieldsetLegend;
Fieldset.Body = FieldsetBody;

export const Figure: React.FC<React.HTMLAttributes<HTMLElement>> & {
  Image: React.FC<React.ImgHTMLAttributes<HTMLImageElement>>;
  Caption: React.FC<React.HTMLAttributes<HTMLElement>>;
} = ({ className, children, ...rest }) => (
  <figure
    className={cn("inline-flex flex-col overflow-hidden rounded-win-md border border-win-stroke bg-win-layer", className)}
    {...rest}
  >
    {children}
  </figure>
);

Figure.Image = ({ className, alt = "", ...rest }) => (
  <img alt={alt} className={cn("block max-w-full object-cover", className)} {...rest} />
);

Figure.Caption = ({ className, children, ...rest }) => (
  <figcaption className={cn("border-t border-win-divider px-3.5 py-2 text-xs text-win-text-secondary", className)} {...rest}>
    {children}
  </figcaption>
);

const bannerVariants = cva(
  "font-win flex w-full items-start gap-3 rounded-win-md border px-4 py-3 text-sm",
  {
    variants: {
      variant: {
        default: "bg-win-layer border-win-stroke text-win-text",
        info: "bg-win-info-bg border-win-info-border text-win-info-text",
        success: "bg-win-success-bg border-win-success-border text-win-success-text",
        warning: "bg-win-warning-bg border-win-warning-border text-win-warning-text",
        danger: "bg-win-danger-bg border-win-danger-border text-win-danger-text",
        help: "bg-win-help-bg border-win-help-border text-win-help-text",
        accent: "bg-win-accent text-win-accent-text border-transparent",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  }
);

const bannerIcons = {
  default: Info,
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
  help: HelpCircle,
  accent: Info,
};

export interface BannerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof bannerVariants> {
  showIcon?: boolean;
}

export const Banner: React.FC<BannerProps> & {
  Title: React.FC<React.HTMLAttributes<HTMLDivElement>>;
  Description: React.FC<React.HTMLAttributes<HTMLDivElement>>;
  Actions: React.FC<React.HTMLAttributes<HTMLDivElement>>;
} = ({ variant = "info", showIcon = true, className, children, ...rest }) => {
  const Icon = bannerIcons[variant ?? "info"];
  return (
    <div role="status" className={cn(bannerVariants({ variant }), className)} {...rest}>
      {showIcon && <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
};
Banner.Title = ({ className, children, ...rest }) => (
  <div className={cn("font-semibold leading-snug", className)} {...rest}>
    {children}
  </div>
);
Banner.Description = ({ className, children, ...rest }) => (
  <div className={cn("mt-0.5 text-[13px] opacity-90", className)} {...rest}>
    {children}
  </div>
);
Banner.Actions = ({ className, children, ...rest }) => (
  <div className={cn("mt-2.5 flex flex-wrap items-center gap-2", className)} {...rest}>
    {children}
  </div>
);
