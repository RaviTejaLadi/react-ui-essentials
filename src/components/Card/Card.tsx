import React, { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

const cardVariants = cva(
  "font-win rounded-win-md border border-win-stroke bg-win-layer text-win-text shadow-win-card transition-all duration-150 ease-win-decel",
  {
    variants: {
      hoverable: {
        true: "hover:bg-win-solid hover:shadow-win-card-hover hover:border-win-stroke-strong",
        false: "",
      },
      variant: {
        default: "bg-win-layer",
        solid: "bg-win-solid",
        subtle: "bg-win-layer-alt",
        acrylic: "win-acrylic",
      },
    },
    defaultVariants: {
      hoverable: false,
      variant: "default",
    },
  }
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  width?: string;
  height?: string;
  padding?: string;
  margin?: string;
}

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("flex flex-col gap-1 border-b border-win-divider px-5 py-3.5", className)} {...rest}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  children,
  ...rest
}) => (
  <h3 className={cn("font-win-display text-[15px] font-semibold leading-snug text-win-text", className)} {...rest}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  className,
  children,
  ...rest
}) => (
  <p className={cn("text-[13px] leading-relaxed text-win-text-secondary", className)} {...rest}>
    {children}
  </p>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("px-5 py-4 text-sm text-win-text", className)} {...rest}>
    {children}
  </div>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div
    className={cn(
      "flex items-center justify-end gap-2 border-t border-win-divider bg-win-layer-alt/60 px-5 py-3 rounded-b-win-md",
      className
    )}
    {...rest}
  >
    {children}
  </div>
);

const CardBase = forwardRef<HTMLDivElement, CardProps>(
  ({ hoverable, variant, width, height, padding, margin, style, className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(cardVariants({ hoverable, variant }), className)}
      style={{ width, height, padding, margin, ...style }}
      {...rest}
    >
      {children}
    </div>
  )
);
CardBase.displayName = "Card";

type CardComponent = React.ForwardRefExoticComponent<CardProps & React.RefAttributes<HTMLDivElement>> & {
  Header: typeof CardHeader;
  Title: typeof CardTitle;
  Description: typeof CardDescription;
  Content: typeof CardContent;
  Footer: typeof CardFooter;
};

export const Card = Object.assign(CardBase, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Content: CardContent,
  Footer: CardFooter,
}) as CardComponent;

export const BasicCard: React.FC<CardProps> = ({ className, children, ...rest }) => (
  <Card className={cn("p-5", className)} {...rest}>
    {children}
  </Card>
);

export const FlexibleCard: React.FC<CardProps & { header?: React.ReactNode; footer?: React.ReactNode }> = ({
  header,
  footer,
  children,
  className,
  ...rest
}) => (
  <Card className={cn("flex flex-col overflow-hidden", className)} {...rest}>
    {header && <CardHeader>{header}</CardHeader>}
    <CardContent className="flex-1">{children}</CardContent>
    {footer && <CardFooter>{footer}</CardFooter>}
  </Card>
);

export const HeaderCard: React.FC<
  Omit<CardProps, "title"> & { title: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode }
> = ({ title, subtitle, actions, children, className, ...rest }) => (
  <Card className={cn("overflow-hidden", className)} {...rest}>
    <CardHeader className="flex-row items-center justify-between gap-4">
      <div className="min-w-0">
        <CardTitle>{title}</CardTitle>
        {subtitle && <CardDescription>{subtitle}</CardDescription>}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

export const ImageCard: React.FC<
  Omit<CardProps, "title"> & { src: string; alt: string; title?: React.ReactNode; description?: React.ReactNode; footer?: React.ReactNode }
> = ({ src, alt, title, description, footer, children, className, ...rest }) => (
  <Card hoverable className={cn("overflow-hidden", className)} {...rest}>
    <div className="aspect-video w-full overflow-hidden border-b border-win-divider bg-win-layer-alt">
      <img src={src} alt={alt} className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]" />
    </div>
    <CardContent className="space-y-1.5">
      {title && <CardTitle>{title}</CardTitle>}
      {description && <CardDescription>{description}</CardDescription>}
      {children}
    </CardContent>
    {footer && <CardFooter>{footer}</CardFooter>}
  </Card>
);

export const MiniCard: React.FC<
  Omit<CardProps, "title"> & { icon?: React.ReactNode; title: React.ReactNode; subtitle?: React.ReactNode }
> = ({ icon, title, subtitle, className, children, ...rest }) => (
  <Card hoverable className={cn("flex items-center gap-3.5 p-3.5", className)} {...rest}>
    {icon && (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-win-sm bg-win-accent-soft text-win-accent [&>svg]:h-5 [&>svg]:w-5">
        {icon}
      </div>
    )}
    <div className="min-w-0 flex-1">
      <div className="truncate text-sm font-semibold text-win-text">{title}</div>
      {subtitle && <div className="truncate text-xs text-win-text-secondary">{subtitle}</div>}
      {children}
    </div>
  </Card>
);

export default Card;
