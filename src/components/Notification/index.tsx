import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';
import { CloseButton } from '../CloseButton';
import { Loader } from '../Loader';

type NotificationVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'help';
type NotificationColor =
  'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'help';
type NotificationRadius = 'sm' | 'md' | 'lg' | 'xl';

/**
 * Class-variance-authority style generator for {@link Notification}.
 */
const notificationVariants = cva(
  [
    'relative flex w-full max-w-full min-w-0 items-start gap-3 overflow-hidden',
    'bg-card/95 backdrop-blur-md text-card-foreground shadow-win-md',
    'px-3.5 py-3 transition-colors duration-150 ease-out motion-reduce:transition-none',
  ].join(' '),
  {
    variants: {
      radius: {
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-xl',
        xl: 'rounded-2xl',
      },
      withBorder: {
        true: 'border border-border/80',
        false: 'border border-transparent',
      },
    },
    defaultVariants: {
      radius: 'lg',
      withBorder: true,
    },
  }
);

const ACCENT_BAR_CLASSES: Record<NotificationVariant, string> = {
  default: 'bg-border',
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning',
  info: 'bg-info',
  help: 'bg-help',
};

const ICON_WELL_CLASSES: Record<NotificationVariant, string> = {
  default: 'bg-muted text-foreground',
  primary: 'bg-primary-soft text-primary-soft-foreground',
  secondary: 'bg-secondary-soft text-secondary-soft-foreground',
  success: 'bg-success-soft text-success-soft-foreground',
  danger: 'bg-danger-soft text-danger-soft-foreground',
  warning: 'bg-warning-soft text-warning-soft-foreground',
  info: 'bg-info-soft text-info-soft-foreground',
  help: 'bg-help-soft text-help-soft-foreground',
};

const LOADER_COLOR_MAP: Record<
  NotificationVariant,
  'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'help'
> = {
  default: 'primary',
  primary: 'primary',
  secondary: 'secondary',
  success: 'success',
  danger: 'danger',
  warning: 'warning',
  info: 'info',
  help: 'help',
};

/**
 * Props for the {@link Notification} toast/banner card.
 */
interface NotificationProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'color'>,
    VariantProps<typeof notificationVariants> {
  /** Short bold heading line. */
  title?: ReactNode;
  /** Main notification body copy. */
  message?: ReactNode;
  /** Optional body content rendered below `message`. */
  children?: ReactNode;
  /** Optional leading icon element shown when `loading` is `false`. */
  icon?: ReactNode;
  /**
   * Semantic visual tone controlling the accent stripe and icon badge tint.
   * Automatically uses `role="alert"` for `'danger'` and `'warning'` unless overridden.
   * @default 'default'
   */
  variant?: NotificationVariant;
  /** Optional alias for `variant` accent color. Takes precedence over `variant` when provided. */
  color?: NotificationColor;
  /**
   * Displays an inline Windows Fluent 2 activity loader in place of `icon`.
   * @default false
   */
  loading?: boolean;
  /**
   * Shows a trailing dismiss button. Defaults to `true` when `onClose` is provided.
   */
  withCloseButton?: boolean;
  /** Called when the dismiss button is clicked. */
  onClose?: () => void;
  /**
   * Accessible label applied to the close button.
   * @default 'Dismiss notification'
   */
  closeButtonLabel?: string;
  /**
   * Displays a subtle hairline border around the card.
   * @default true
   */
  withBorder?: boolean;
  /**
   * Corner radius preset.
   * @default 'lg'
   */
  radius?: NotificationRadius;
}

/**
 * Crisp Windows Notification Center-inspired banner/toast card with semantic accent stripe,
 * optional icon well or loading spinner, dismiss control, and accessible live-region roles.
 *
 * @example
 * ```tsx
 * import { Notification } from 'win-ui/notification';
 * import { CheckCircle2 } from "@/internal/icons";
 *
 * <Notification
 *   variant="success"
 *   icon={<CheckCircle2 className="size-4" />}
 *   title="Sync complete"
 *   message="All 24 documents are up to date."
 *   onClose={() => dismiss()}
 * />
 * ```
 */
const Notification = forwardRef<HTMLDivElement, NotificationProps>(
  (
    {
      title,
      message,
      children,
      icon,
      variant = 'default',
      color,
      loading = false,
      withCloseButton,
      onClose,
      closeButtonLabel = 'Dismiss notification',
      withBorder = true,
      radius = 'lg',
      role,
      className,
      ...rest
    },
    ref
  ) => {
    const tone: NotificationVariant = color ?? variant;
    const showCloseButton = withCloseButton ?? Boolean(onClose);
    const resolvedRole =
      role ?? (tone === 'danger' || tone === 'warning' ? 'alert' : 'status');
    const body = message ?? children;

    return (
      <div
        ref={ref}
        role={resolvedRole}
        data-variant={tone}
        className={cn(
          'win-ui',
          notificationVariants({ radius, withBorder }),
          className
        )}
        {...rest}
      >
        <span
          aria-hidden="true"
          className={cn(
            'absolute bottom-2.5 left-1.5 top-2.5 w-1 rounded-full',
            ACCENT_BAR_CLASSES[tone]
          )}
        />

        {loading || icon ? (
          <div
            className={cn(
              'ml-1.5 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full',
              loading ? 'bg-muted/80' : ICON_WELL_CLASSES[tone]
            )}
          >
            {loading ? (
              <Loader
                variant="spinner"
                size="sm"
                color={LOADER_COLOR_MAP[tone]}
                label="Loading"
              />
            ) : (
              <span aria-hidden="true" className="inline-flex items-center">
                {icon}
              </span>
            )}
          </div>
        ) : (
          <span aria-hidden="true" className="ml-1 shrink-0" />
        )}

        <div className="min-w-0 flex-1">
          {title ? (
            <div className="text-[13px] font-semibold leading-snug tracking-[-0.01em] text-foreground">
              {title}
            </div>
          ) : null}
          {body ? (
            <div
              className={cn(
                'text-[13px] leading-relaxed text-muted-foreground break-words',
                title && 'mt-0.5'
              )}
            >
              {body}
            </div>
          ) : null}
          {message && children ? (
            <div className="mt-1.5 text-[13px] text-muted-foreground break-words">
              {children}
            </div>
          ) : null}
        </div>

        {showCloseButton ? (
          <CloseButton
            size="sm"
            variant="light"
            aria-label={closeButtonLabel}
            onClick={onClose}
            className="mt-0.5 shrink-0"
          />
        ) : null}
      </div>
    );
  }
);

Notification.displayName = 'Notification';

export { Notification, notificationVariants };
export type {
  NotificationProps,
  NotificationVariant,
  NotificationColor,
  NotificationRadius,
};
