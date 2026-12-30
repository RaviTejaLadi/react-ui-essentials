import React, { forwardRef, useState } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, Copy } from "@/internal/icons";
import { cn } from "../../utils/cn";

const codeVariants = cva(
  "font-win-mono inline-flex items-center gap-1.5 rounded-win-sm border px-1.5 py-0.5 text-[0.875em] leading-snug",
  {
    variants: {
      variant: {
        default: "bg-win-layer-alt border-win-stroke text-win-text",
        primary: "bg-win-accent-soft border-win-accent-border text-win-accent",
        accent: "bg-win-accent-soft border-win-accent-border text-win-accent",
        secondary: "bg-win-layer-alt border-win-stroke text-win-text-secondary",
        success: "bg-win-success-bg border-win-success-border text-win-success-text",
        warning: "bg-win-warning-bg border-win-warning-border text-win-warning-text",
        danger: "bg-win-danger-bg border-win-danger-border text-win-danger-text",
        info: "bg-win-info-bg border-win-info-border text-win-info-text",
        help: "bg-win-help-bg border-win-help-border text-win-help-text",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface CodeProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof codeVariants> {
  copyable?: boolean;
}

const Code = forwardRef<HTMLElement, CodeProps>(
  ({ variant = "default", copyable = false, className, children, ...rest }, ref) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
      if (typeof children !== "string") return;
      try {
        await navigator.clipboard.writeText(children);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      } catch {
        // Ignore clipboard errors
      }
    };

    return (
      <code ref={ref} className={cn(codeVariants({ variant }), className)} {...rest}>
        <span>{children}</span>
        {copyable && typeof children === "string" && (
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Copied" : "Copy code"}
            className="win-focus-ring inline-flex h-4 w-4 items-center justify-center rounded-win-xs text-current opacity-70 transition-opacity hover:opacity-100"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          </button>
        )}
      </code>
    );
  }
);

Code.displayName = "Code";

export default Code;
