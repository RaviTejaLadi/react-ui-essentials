import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utils';

type PresenceStatus = 'online' | 'busy' | 'away' | 'offline';

const STATUS_COLORS: Record<PresenceStatus, string> = {
  online: 'bg-success',
  busy: 'bg-danger',
  away: 'bg-warning',
  offline: 'bg-muted-foreground/60',
};

const STATUS_LABELS: Record<PresenceStatus, string> = {
  online: 'Online',
  busy: 'Busy',
  away: 'Away',
  offline: 'Offline',
};

interface PersonaProps extends HTMLAttributes<HTMLDivElement> {
  /** Primary display name. */
  name: string;
  /** Secondary role, email, or status line. */
  description?: ReactNode;
  /** Optional avatar image URL. */
  src?: string;
  /** Optional fallback initials when `src` is absent. */
  initials?: string;
  /** Presence status dot rendered on the avatar corner. */
  status?: PresenceStatus;
  /** Trailing slot (e.g. menu button or badge). */
  rightSection?: ReactNode;
  /** Size preset. @default 'md' */
  size?: 'sm' | 'md' | 'lg';
}

const Persona = forwardRef<HTMLDivElement, PersonaProps>(
  (
    {
      className,
      name,
      description,
      src,
      initials,
      status,
      rightSection,
      size = 'md',
      ...rest
    },
    ref
  ) => {
    const computedInitials =
      initials ??
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');

    const avatarSize =
      size === 'sm'
        ? 'size-8 text-xs'
        : size === 'lg'
          ? 'size-12 text-sm'
          : 'size-10 text-xs';

    return (
      <div
        ref={ref}
        className={cn('win-ui', 'flex min-w-0 items-center gap-3', className)}
        {...rest}
      >
        <div className="relative shrink-0">
          {src ? (
            <img
              src={src}
              alt={name}
              className={cn(
                'border-border/80 rounded-full border object-cover',
                avatarSize
              )}
            />
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                'bg-primary-soft text-primary-soft-foreground border-primary/20 inline-flex items-center justify-center rounded-full border font-semibold',
                avatarSize
              )}
            >
              {computedInitials}
            </span>
          )}
          {status ? (
            <span
              title={STATUS_LABELS[status]}
              aria-label={STATUS_LABELS[status]}
              className={cn(
                'ring-card absolute bottom-0 right-0 size-2.5 rounded-full ring-2',
                STATUS_COLORS[status]
              )}
            />
          ) : null}
        </div>
        <div className="min-w-0 flex-1 leading-snug">
          <div
            className={cn(
              'text-foreground truncate font-semibold tracking-[-0.01em]',
              size === 'sm'
                ? 'text-xs'
                : size === 'lg'
                  ? 'text-[15px]'
                  : 'text-[13px]'
            )}
          >
            {name}
          </div>
          {description ? (
            <div className="text-muted-foreground truncate text-xs">
              {description}
            </div>
          ) : null}
        </div>
        {rightSection ? <div className="shrink-0">{rightSection}</div> : null}
      </div>
    );
  }
);

Persona.displayName = 'Persona';

export { Persona };
export type { PersonaProps, PresenceStatus };
