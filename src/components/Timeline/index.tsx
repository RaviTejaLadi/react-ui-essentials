import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';

interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  /** Index of the last active item (0-based). @default -1 */
  active?: number;
  /** Bullet size in pixels. @default 22 */
  bulletSize?: number;
}

const Timeline = forwardRef<HTMLOListElement, TimelineProps>(
  ({ className, active = -1, bulletSize = 22, children, ...rest }, ref) => {
    const items = Children.toArray(children).filter(isValidElement);

    return (
      <ol
        ref={ref}
        className={cn('win-ui', 'm-0 list-none space-y-0 p-0', className)}
        {...rest}
      >
        {items.map((child, idx) =>
          cloneElement(child as ReactElement<TimelineItemInternalProps>, {
            __active: idx <= active,
            __lineActive: idx < active,
            __isLast: idx === items.length - 1,
            __bulletSize: bulletSize,
          })
        )}
      </ol>
    );
  }
);

Timeline.displayName = 'Timeline';

interface TimelineItemInternalProps {
  __active?: boolean;
  __lineActive?: boolean;
  __isLast?: boolean;
  __bulletSize?: number;
}

interface TimelineItemProps
  extends
    Omit<HTMLAttributes<HTMLLIElement>, 'title'>,
    TimelineItemInternalProps {
  title?: ReactNode;
  bullet?: ReactNode;
  timestamp?: ReactNode;
}

const TimelineItem = forwardRef<HTMLLIElement, TimelineItemProps>(
  (
    {
      className,
      title,
      bullet,
      timestamp,
      children,
      __active = false,
      __lineActive = false,
      __isLast = false,
      __bulletSize = 22,
      ...rest
    },
    ref
  ) => (
    <li
      ref={ref}
      className={cn('relative flex gap-3.5 pb-6 last:pb-0', className)}
      {...rest}
    >
      <div className="relative flex flex-col items-center">
        <span
          aria-hidden="true"
          style={{ width: __bulletSize, height: __bulletSize }}
          className={cn(
            'relative z-10 flex shrink-0 items-center justify-center rounded-full border-2 transition-colors [&_svg]:size-3',
            __active
              ? 'border-primary bg-primary text-primary-foreground shadow-win-xs'
              : 'border-border bg-card text-muted-foreground'
          )}
        >
          {bullet}
        </span>
        {!__isLast ? (
          <span
            aria-hidden="true"
            className={cn(
              'mt-1 w-0.5 flex-1 rounded-full transition-colors',
              __lineActive ? 'bg-primary' : 'bg-border'
            )}
          />
        ) : null}
      </div>
      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          {title ? (
            <h4 className="text-foreground text-[13.5px] font-semibold tracking-[-0.01em]">
              {title}
            </h4>
          ) : null}
          {timestamp ? (
            <time className="text-muted-foreground text-[11px] tabular-nums">
              {timestamp}
            </time>
          ) : null}
        </div>
        {children ? (
          <div className="text-muted-foreground mt-1 text-xs leading-relaxed">
            {children}
          </div>
        ) : null}
      </div>
    </li>
  )
);

TimelineItem.displayName = 'TimelineItem';

const TimelineComponent = Object.assign(Timeline, {
  Item: TimelineItem,
});

export { TimelineComponent as Timeline, TimelineItem };
export type { TimelineProps, TimelineItemProps };
