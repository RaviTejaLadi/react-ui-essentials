import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { AlertCircle, AlertTriangle, CheckCircle2, HelpCircle, Info } from "@/internal/icons";
import CloseButton from "../CloseButton/CloseButton";
import { cn } from "../../utils/cn";

const alertVariants = cva(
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
      },
    },
    defaultVariants: {
      variant: "info",
    },
  }
);

const alertIconMap = {
  default: Info,
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
  help: HelpCircle,
};

const AlertHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("font-semibold leading-snug", className)} {...rest}>
    {children}
  </div>
);

const AlertBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("mt-0.5 text-[13.5px] leading-relaxed text-win-text-secondary", className)} {...rest}>
    {children}
  </div>
);

const AlertFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("mt-2.5 flex flex-wrap items-center gap-2", className)} {...rest}>
    {children}
  </div>
);

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof alertVariants> {
  title?: React.ReactNode;
  dismissible?: boolean;
  onClose?: () => void;
  showIcon?: boolean;
}

export const Alert: React.FC<AlertProps> & {
  Header: typeof AlertHeader;
  Body: typeof AlertBody;
  Footer: typeof AlertFooter;
} = ({
  variant = "info",
  title,
  dismissible = false,
  onClose,
  showIcon = true,
  className,
  children,
  ...rest
}) => {
  const Icon = alertIconMap[variant ?? "info"];
  return (
    <div
      role={variant === "danger" ? "alert" : "status"}
      className={cn(alertVariants({ variant }), className)}
      {...rest}
    >
      {showIcon && <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <div className="min-w-0 flex-1">
        {title && <AlertHeader>{title}</AlertHeader>}
        {children}
      </div>
      {dismissible && <CloseButton size="xs" onClick={onClose} aria-label="Dismiss alert" />}
    </div>
  );
};
Alert.Header = AlertHeader;
Alert.Body = AlertBody;
Alert.Footer = AlertFooter;

export default Alert;
