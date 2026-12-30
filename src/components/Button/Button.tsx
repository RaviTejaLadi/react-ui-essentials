import React, { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

export const buttonVariants = cva(
  "font-win win-focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap select-none font-medium transition-all duration-150 ease-win-decel disabled:pointer-events-none disabled:opacity-45 active:scale-[0.985]",
  {
    variants: {
      variant: {
        default:
          "win-control-surface text-win-text hover:bg-win-control-hover active:bg-win-control-active",
        secondary:
          "win-control-surface text-win-text hover:bg-win-control-hover active:bg-win-control-active",
        primary:
          "bg-win-accent text-win-accent-text border border-transparent border-b-black/20 hover:bg-win-accent-hover active:bg-win-accent-active shadow-win-control",
        accent:
          "bg-win-accent text-win-accent-text border border-transparent border-b-black/20 hover:bg-win-accent-hover active:bg-win-accent-active shadow-win-control",
        success:
          "bg-win-success text-white dark:text-black border border-transparent border-b-black/20 hover:brightness-105 active:brightness-95 shadow-win-control",
        danger:
          "bg-win-danger text-white dark:text-black border border-transparent border-b-black/20 hover:brightness-105 active:brightness-95 shadow-win-control",
        warning:
          "bg-win-warning text-white dark:text-black border border-transparent border-b-black/20 hover:brightness-105 active:brightness-95 shadow-win-control",
        info:
          "bg-win-info-bg text-win-info-text border border-win-info-border hover:brightness-95 active:brightness-90",
        help:
          "bg-win-help-bg text-win-help-text border border-win-help-border hover:brightness-95 active:brightness-90",
        outline:
          "bg-transparent text-win-text border border-win-stroke-strong hover:bg-win-subtle-hover active:bg-win-subtle-active",
        subtle:
          "bg-transparent text-win-text border border-transparent hover:bg-win-subtle-hover active:bg-win-subtle-active",
        ghost:
          "bg-transparent text-win-text-secondary border border-transparent hover:bg-win-subtle-hover hover:text-win-text active:bg-win-subtle-active",
        link:
          "bg-transparent text-win-accent border border-transparent hover:underline underline-offset-4 px-1",
      },
      size: {
        xs: "h-7 px-2.5 text-xs",
        sm: "h-8 px-3 text-[13px]",
        md: "h-9 px-3.5 text-sm",
        lg: "h-10 px-4 text-sm",
        xl: "h-11 px-5 text-base",
      },
      raised: {
        true: "shadow-win-card-hover",
        false: "",
      },
      rounded: {
        true: "rounded-full",
        false: "rounded-win-sm",
      },
      block: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      raised: false,
      rounded: false,
      block: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const ButtonIcon: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  children,
  className,
  ...rest
}) => (
  <span className={cn("inline-flex shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4", className)} {...rest}>
    {children}
  </span>
);

export const ButtonText: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  children,
  className,
  ...rest
}) => (
  <span className={cn("inline-flex items-center", className)} {...rest}>
    {children}
  </span>
);

type ButtonComponent = React.ForwardRefExoticComponent<
  ButtonProps & React.RefAttributes<HTMLButtonElement>
> & {
  Icon: typeof ButtonIcon;
  Text: typeof ButtonText;
};

const ButtonBase = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      type = "button",
      variant,
      size,
      raised,
      rounded,
      block,
      isLoading = false,
      disabled,
      className,
      children,
      ...rest
    },
    ref
  ) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      className={cn(buttonVariants({ variant, size, raised, rounded, block }), className)}
      {...rest}
    >
      {isLoading && (
        <svg className="h-3.5 w-3.5 animate-win-ring-spin" viewBox="0 0 24 24" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="animate-win-ring-dash"
          />
        </svg>
      )}
      {children}
    </button>
  )
);

ButtonBase.displayName = "Button";

const Button = Object.assign(ButtonBase, {
  Icon: ButtonIcon,
  Text: ButtonText,
}) as ButtonComponent;

export default Button;
