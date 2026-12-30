import React, { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

const linkVariants = cva(
  "font-win win-focus-ring inline-flex items-center gap-1 rounded-win-xs transition-colors duration-150",
  {
    variants: {
      variant: {
        default: "text-win-accent hover:underline underline-offset-4",
        primary: "text-win-accent hover:underline underline-offset-4",
        secondary: "text-win-text-secondary hover:text-win-text hover:underline underline-offset-4",
        subtle: "text-win-text hover:text-win-accent",
        danger: "text-win-danger-text hover:underline underline-offset-4",
        success: "text-win-success-text hover:underline underline-offset-4",
      },
      underline: {
        true: "underline underline-offset-4",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      underline: false,
    },
  }
);

export interface LinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof linkVariants> {
  to?: string;
}

const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  ({ to, href, variant, underline, className, children, ...rest }, ref) => (
    <a
      ref={ref}
      href={href ?? to}
      className={cn(linkVariants({ variant, underline }), className)}
      {...rest}
    >
      {children}
    </a>
  )
);

Link.displayName = "Link";

export default Link;
