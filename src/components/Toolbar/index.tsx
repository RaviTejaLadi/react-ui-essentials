import {
  forwardRef,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';

interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  /** Orientation for keyboard roving arrow navigation. @default 'horizontal' */
  orientation?: 'horizontal' | 'vertical';
}

const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(
  (
    {
      className,
      orientation = 'horizontal',
      onKeyDown,
      'aria-label': ariaLabel = 'Toolbar',
      ...rest
    },
    ref
  ) => {
    const innerRef = useRef<HTMLDivElement>(null);
    const mergedRef = useMergedRef(innerRef, ref);

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      const prevKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
      const nextKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
      if (![prevKey, nextKey, 'Home', 'End'].includes(event.key)) return;

      const root = innerRef.current;
      if (!root) return;
      const items = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      );
      if (items.length === 0) return;

      const currentIdx = items.indexOf(document.activeElement as HTMLElement);
      if (currentIdx < 0) return;

      event.preventDefault();
      if (event.key === 'Home') items[0].focus();
      else if (event.key === 'End') items[items.length - 1].focus();
      else if (event.key === nextKey)
        items[(currentIdx + 1) % items.length].focus();
      else items[(currentIdx - 1 + items.length) % items.length].focus();
    };

    return (
      <div
        ref={mergedRef}
        role="toolbar"
        aria-label={ariaLabel}
        aria-orientation={orientation}
        onKeyDown={handleKeyDown}
        className={cn(
          'win-ui',
          'border-border/80 bg-card/90 shadow-win-xs inline-flex max-w-full items-center gap-1 rounded-win-md border p-1 backdrop-blur-md',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
          className
        )}
        {...rest}
      />
    );
  }
);

Toolbar.displayName = 'Toolbar';

const ToolbarGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div
      ref={ref}
      role="group"
      className={cn('inline-flex flex-wrap items-center max-w-full gap-0.5', className)}
      {...rest}
    />
  )
);

ToolbarGroup.displayName = 'ToolbarGroup';

const ToolbarSeparator = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...rest }, ref) => (
  <div
    ref={ref}
    role="separator"
    aria-orientation="vertical"
    className={cn('bg-border/80 mx-1 h-5 w-px shrink-0', className)}
    {...rest}
  />
));

ToolbarSeparator.displayName = 'ToolbarSeparator';

const ToolbarComponent = Object.assign(Toolbar, {
  Group: ToolbarGroup,
  Separator: ToolbarSeparator,
});

export { ToolbarComponent as Toolbar, ToolbarGroup, ToolbarSeparator };
export type { ToolbarProps };
