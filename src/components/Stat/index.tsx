import { forwardRef, type HTMLAttributes } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from "@/internal/icons";
import { cn } from '@/utils';

const Stat = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(
        'win-ui',
        'border-border/85 bg-card shadow-win-xs flex min-w-0 flex-col gap-1.5 rounded-win-lg border p-4',
        className
      )}
      {...rest}
    />
  )
);
Stat.displayName = 'Stat';

const StatLabel = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(
        'text-muted-foreground text-xs font-medium tracking-[0.01em]',
        className
      )}
      {...rest}
    />
  )
);
StatLabel.displayName = 'StatLabel';

const StatValue = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn(
        'text-foreground text-2xl font-bold tabular-nums tracking-[-0.03em]',
        className
      )}
      {...rest}
    />
  )
);
StatValue.displayName = 'StatValue';

interface StatDeltaProps extends HTMLAttributes<HTMLSpanElement> {
  trend?: 'up' | 'down' | 'neutral';
}

const StatDelta = forwardRef<HTMLSpanElement, StatDeltaProps>(
  ({ className, trend = 'neutral', children, ...rest }, ref) => (
    <span
      ref={ref}
      className={cn(
        'inline-flex w-fit items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
        trend === 'up' && 'bg-success-soft text-success-soft-foreground',
        trend === 'down' && 'bg-danger-soft text-danger-soft-foreground',
        trend === 'neutral' && 'bg-muted text-muted-foreground',
        className
      )}
      {...rest}
    >
      {trend === 'up' ? (
        <ArrowUpRight className="size-3" aria-hidden="true" />
      ) : trend === 'down' ? (
        <ArrowDownRight className="size-3" aria-hidden="true" />
      ) : (
        <Minus className="size-3" aria-hidden="true" />
      )}
      {children}
    </span>
  )
);
StatDelta.displayName = 'StatDelta';

const StatHelpText = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn('text-muted-foreground text-xs', className)}
      {...rest}
    />
  )
);
StatHelpText.displayName = 'StatHelpText';

const StatComponent = Object.assign(Stat, {
  Label: StatLabel,
  Value: StatValue,
  Delta: StatDelta,
  HelpText: StatHelpText,
});

export { StatComponent as Stat, StatLabel, StatValue, StatDelta, StatHelpText };
export type { StatDeltaProps };
