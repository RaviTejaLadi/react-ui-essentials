import React from 'react';
import { cva } from 'class-variance-authority';
import {
  AlertCircle,
  Lock,
  ServerCrash,
  ShieldAlert,
  Wrench,
} from "@/internal/icons";
import { buttonVariants } from '../Button';
import { cn } from '@/utils';

const errorBadgeVariants = cva(
  'mx-auto mb-5 inline-flex size-14 items-center justify-center rounded-2xl border shadow-win-xs',
  {
    variants: {
      variant: {
        '401':
          'border-warning-soft-border bg-warning-soft text-warning-soft-foreground',
        '403':
          'border-danger-soft-border bg-danger-soft text-danger-soft-foreground',
        '404':
          'border-primary-soft-border bg-primary-soft text-primary-soft-foreground',
        '500':
          'border-danger-soft-border bg-danger-soft text-danger-soft-foreground',
        '503': 'border-help-soft-border bg-help-soft text-help-soft-foreground',
      },
    },
    defaultVariants: {
      variant: '404',
    },
  }
);

const errorIcons = {
  '401': Lock,
  '403': ShieldAlert,
  '404': AlertCircle,
  '500': ServerCrash,
  '503': Wrench,
};

const errorContent = {
  '401': {
    title: 'Authentication required',
    description:
      'Please sign in with valid credentials to access this resource.',
    buttons: [
      { text: 'Go back', variant: 'outline' as const },
      { text: 'Back to home', variant: 'primary' as const },
    ],
  },
  '403': {
    title: 'Access denied',
    description:
      'You do not have permission to view this resource. Contact your administrator if you need access.',
    buttons: [
      { text: 'Go back', variant: 'outline' as const },
      { text: 'Back to home', variant: 'primary' as const },
    ],
  },
  '404': {
    title: 'Page not found',
    description:
      'The page you are looking for does not exist or may have been moved.',
    buttons: [
      { text: 'Go back', variant: 'outline' as const },
      { text: 'Back to home', variant: 'primary' as const },
    ],
  },
  '500': {
    title: 'Something went wrong',
    description:
      'An unexpected error occurred on our side. Please try again in a moment.',
    buttons: [
      { text: 'Go back', variant: 'outline' as const },
      { text: 'Back to home', variant: 'primary' as const },
    ],
  },
  '503': {
    title: 'Scheduled maintenance',
    description:
      'This service is temporarily unavailable while we perform updates. Please check back shortly.',
    buttons: [
      { text: 'Learn more', variant: 'outline' as const },
      { text: 'Back to home', variant: 'primary' as const },
    ],
  },
};

/**
 * Props for the {@link ErrorPage} component.
 */
export interface ErrorPageProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * HTTP status code preset controlling the icon, heading, description, and action buttons.
   * @default '404'
   */
  variant?: '401' | '403' | '404' | '500' | '503';
  /** Called when the user clicks "Go back". Defaults to `window.history.back()`. */
  onGoBack?: () => void;
  /** Called when the user clicks "Back to home". Defaults to navigating to `'/'`. */
  onBackToHome?: () => void;
  /** Called when the user clicks "Learn more" (only rendered for `variant="503"`). */
  onLearnMore?: () => void;
}

/**
 * Windows Fluent 2-inspired system status / HTTP error page adapting seamlessly to light and dark themes.
 *
 * @example
 * ```tsx
 * <ErrorPage
 *   variant="404"
 *   onGoBack={() => navigate(-1)}
 *   onBackToHome={() => navigate('/')}
 * />
 * ```
 */
export const ErrorPage: React.FC<ErrorPageProps> = ({
  variant = '404',
  onGoBack = () => {
    if (typeof window !== 'undefined') window.history.back();
  },
  onBackToHome = () => {
    if (typeof window !== 'undefined') window.location.href = '/';
  },
  onLearnMore,
  className,
  ...rest
}) => {
  const content = errorContent[variant];
  const Icon = errorIcons[variant];

  const handleButtonClick = (buttonText: string) => {
    switch (buttonText) {
      case 'Go back':
        onGoBack();
        break;
      case 'Back to home':
        onBackToHome();
        break;
      case 'Learn more':
        onLearnMore?.();
        break;
      default:
        break;
    }
  };

  return (
    <div
      className={cn(
        'flex min-h-[60vh] w-full min-w-0 flex-col items-center justify-center bg-background px-4 py-10 text-center text-foreground sm:px-6 sm:py-16',
        className
      )}
      {...rest}
    >
      <div className="w-full max-w-md rounded-2xl border border-border/85 bg-card p-5 shadow-win-md sm:p-8">
        <div className={cn(errorBadgeVariants({ variant }))}>
          <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
          Error {variant}
        </p>
        <h1 className="mt-2 break-words text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-2xl">
          {content.title}
        </h1>
        <p className="mt-2.5 break-words text-sm leading-relaxed text-muted-foreground">
          {content.description}
        </p>
        <div className="mt-6 flex flex-col flex-wrap justify-center gap-2.5 sm:mt-7 sm:flex-row">
          {content.buttons.map((button) => (
            <button
              key={button.text}
              type="button"
              onClick={() => handleButtonClick(button.text)}
              className={cn(
                buttonVariants({ variant: button.variant, size: 'md' }),
                'w-full sm:w-auto'
              )}
            >
              {button.text}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

ErrorPage.displayName = 'ErrorPage';
