import React, { useState } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "@/internal/icons";
import { cn } from "../../utils/cn";

const avatarSizes = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

const statusColors = {
  online: "bg-[#13a10e]",
  away: "bg-[#fce100]",
  busy: "bg-[#c42b1c]",
  offline: "bg-[#8a8886]",
};

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: keyof typeof avatarSizes;
  src?: string;
  alt?: string;
  fallback?: string;
  status?: keyof typeof statusColors;
  shape?: "circle" | "rounded";
}

export const AvatarImage: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = ({
  className,
  alt = "",
  ...rest
}) => <img alt={alt} className={cn("h-full w-full object-cover", className)} {...rest} />;

export const AvatarFallback: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  className,
  children,
  ...rest
}) => (
  <span className={cn("flex h-full w-full items-center justify-center font-semibold uppercase", className)} {...rest}>
    {children}
  </span>
);

export const Avatar: React.FC<AvatarProps> & {
  Image: typeof AvatarImage;
  Fallback: typeof AvatarFallback;
} = ({ size = "md", src, alt = "Avatar", fallback, status, shape = "circle", className, children, ...rest }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center border border-win-stroke bg-win-accent-soft font-win text-win-accent select-none",
        avatarSizes[size],
        shape === "circle" ? "rounded-full" : "rounded-win-sm",
        className
      )}
      {...rest}
    >
      <div className={cn("h-full w-full overflow-hidden", shape === "circle" ? "rounded-full" : "rounded-win-sm")}>
        {children ?? (src && !imgError ? (
          <img src={src} alt={alt} onError={() => setImgError(true)} className="h-full w-full object-cover" />
        ) : (
          <AvatarFallback>{fallback ?? alt.slice(0, 2)}</AvatarFallback>
        ))}
      </div>
      {status && (
        <span
          aria-label={status}
          className={cn(
            "absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-win-solid",
            statusColors[status]
          )}
        />
      )}
    </div>
  );
};
Avatar.Image = AvatarImage;
Avatar.Fallback = AvatarFallback;

const badgeVariants = cva(
  "font-win inline-flex items-center gap-1 whitespace-nowrap rounded-full border font-medium leading-none",
  {
    variants: {
      variant: {
        default: "bg-win-layer-alt border-win-stroke text-win-text-secondary",
        primary: "bg-win-accent border-transparent text-win-accent-text",
        accent: "bg-win-accent-soft border-win-accent-border text-win-accent",
        secondary: "bg-win-layer-alt border-win-stroke text-win-text-secondary",
        success: "bg-win-success-bg border-win-success-border text-win-success-text",
        warning: "bg-win-warning-bg border-win-warning-border text-win-warning-text",
        danger: "bg-win-danger-bg border-win-danger-border text-win-danger-text",
        info: "bg-win-info-bg border-win-info-border text-win-info-text",
        help: "bg-win-help-bg border-win-help-border text-win-help-text",
        outline: "bg-transparent border-win-stroke-strong text-win-text",
      },
      size: {
        xs: "px-1.5 py-0.5 text-[10px]",
        sm: "px-2 py-0.5 text-[11px]",
        md: "px-2.5 py-1 text-xs",
        lg: "px-3 py-1 text-[13px]",
      },
    },
    defaultVariants: {
      variant: "accent",
      size: "sm",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export const BadgeIcon: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  className,
  children,
  ...rest
}) => (
  <span className={cn("inline-flex [&>svg]:h-3 [&>svg]:w-3", className)} {...rest}>
    {children}
  </span>
);

export const Badge: React.FC<BadgeProps> & { Icon: typeof BadgeIcon } = ({
  variant,
  size,
  dot = false,
  className,
  children,
  ...rest
}) => (
  <span className={cn(badgeVariants({ variant, size }), className)} {...rest}>
    {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
    {children}
  </span>
);
Badge.Icon = BadgeIcon;

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: VariantProps<typeof badgeVariants>["variant"];
  size?: "sm" | "md" | "lg";
  removable?: boolean;
  onRemove?: () => void;
  icon?: React.ReactNode;
}

export const Tag: React.FC<TagProps> = ({
  variant = "default",
  size = "md",
  removable = false,
  onRemove,
  icon,
  className,
  children,
  ...rest
}) => (
  <span
    className={cn(
      badgeVariants({ variant, size }),
      "rounded-win-sm pr-1.5",
      !removable && "px-2.5",
      className
    )}
    {...rest}
  >
    {icon && <span className="[&>svg]:h-3 [&>svg]:w-3">{icon}</span>}
    <span>{children}</span>
    {removable && (
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove tag"
        className="win-focus-ring ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-win-xs opacity-70 hover:bg-black/10 hover:opacity-100 dark:hover:bg-white/10"
      >
        <X className="h-2.5 w-2.5" />
      </button>
    )}
  </span>
);
