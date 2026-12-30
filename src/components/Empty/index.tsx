import { cn } from '@/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import React, { forwardRef } from 'react';

/**
 * Class-variance-authority style generator for {@link EmptyMedia}.
 */
const emptyMediaVariants = cva(
  'mb-1 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-transparent text-muted-foreground',
        icon: "flex size-12 shrink-0 items-center justify-center rounded-2xl border border-border/80 bg-card text-foreground shadow-win-xs [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

/**
 * Props for {@link EmptyMedia}.
 */
interface EmptyMediaProps
  extends React.ComponentProps<'div'>, VariantProps<typeof emptyMediaVariants> {
  /**
   * Presentation style for the empty-state illustration or icon.
   * @default 'default'
   */
  variant?: 'default' | 'icon' | null;
}

/**
 * Dashed-border empty-state surface for lists, search results, or onboarding views.
 *
 * @example
 * ```tsx
 * <Empty>
 *   <EmptyHeader>
 *     <EmptyMedia variant="icon">
 *       <FolderOpen />
 *     </EmptyMedia>
 *     <EmptyTitle>No files yet</EmptyTitle>
 *     <EmptyDescription>Upload a document to get started.</EmptyDescription>
 *   </EmptyHeader>
 *   <EmptyContent>
 *     <Button size="sm">Upload file</Button>
 *   </EmptyContent>
 * </Empty>
 * ```
 */
const Empty = forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="empty"
      className={cn(
        'win-ui',
        'flex w-full min-w-0 max-w-full flex-1 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border/90 bg-card/50 p-5 text-center text-balance sm:gap-5 sm:p-8 md:p-12',
        className
      )}
      {...props}
    />
  )
);

/**
 * Groups the media, title, and description inside an {@link Empty} state.
 */
const EmptyHeader = forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="empty-header"
      className={cn(
        'flex w-full max-w-sm min-w-0 flex-col items-center gap-2 text-center',
        className
      )}
      {...props}
    />
  )
);

/**
 * Icon or visual slot displayed at the top of an {@link EmptyHeader}.
 */
const EmptyMedia = forwardRef<HTMLDivElement, EmptyMediaProps>(
  ({ className, variant = 'default', ...props }, ref) => (
    <div
      ref={ref}
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant }), className)}
      {...props}
    />
  )
);

/**
 * Concise heading (`<h3>`) inside an {@link EmptyHeader}.
 */
const EmptyTitle = forwardRef<HTMLHeadingElement, React.ComponentProps<'h3'>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      data-slot="empty-title"
      className={cn(
        'break-words text-base font-semibold tracking-[-0.02em] text-foreground sm:text-[17px]',
        className
      )}
      {...props}
    />
  )
);

/**
 * Supporting copy beneath {@link EmptyTitle}.
 */
const EmptyDescription = forwardRef<
  HTMLParagraphElement,
  React.ComponentProps<'p'>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    data-slot="empty-description"
    className={cn(
      'break-words text-[13px] leading-relaxed text-muted-foreground [&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4',
      className
    )}
    {...props}
  />
));

/**
 * Action area below {@link EmptyHeader} for buttons, forms, or links.
 */
const EmptyContent = forwardRef<HTMLDivElement, React.ComponentProps<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="empty-content"
      className={cn(
        'flex w-full max-w-sm min-w-0 flex-col items-center gap-3 text-sm text-balance',
        className
      )}
      {...props}
    />
  )
);

Empty.displayName = 'Empty';
EmptyHeader.displayName = 'EmptyHeader';
EmptyMedia.displayName = 'EmptyMedia';
EmptyTitle.displayName = 'EmptyTitle';
EmptyDescription.displayName = 'EmptyDescription';
EmptyContent.displayName = 'EmptyContent';

const EmptyCompound = Object.assign(Empty, {
  Header: EmptyHeader,
  Media: EmptyMedia,
  Title: EmptyTitle,
  Description: EmptyDescription,
  Content: EmptyContent,
});

export {
  EmptyCompound as Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyMedia,
  emptyMediaVariants,
};
export type { EmptyMediaProps };
