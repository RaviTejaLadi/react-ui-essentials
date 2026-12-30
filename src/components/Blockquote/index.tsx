import {
  forwardRef,
  type BlockquoteHTMLAttributes,
  type ReactNode,
} from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

const blockquoteVariants = cva(
  'relative rounded-r-win-md border-l-[3px] px-5 py-4 text-[14px] leading-relaxed text-foreground',
  {
    variants: {
      variant: {
        primary: 'border-l-primary bg-primary-soft/50',
        secondary: 'border-l-muted-foreground/50 bg-muted/45',
        success: 'border-l-success bg-success-soft/50',
        warning: 'border-l-warning bg-warning-soft/50',
        danger: 'border-l-danger bg-danger-soft/50',
        info: 'border-l-info bg-info-soft/50',
      },
    },
    defaultVariants: {
      variant: 'primary',
    },
  }
);

interface BlockquoteProps
  extends
    Omit<BlockquoteHTMLAttributes<HTMLQuoteElement>, 'cite'>,
    VariantProps<typeof blockquoteVariants> {
  /** Author or source citation rendered below the quote. */
  cite?: ReactNode;
  /** Optional URL for the HTML `cite` attribute. */
  citeUrl?: string;
  /** Optional decorative leading icon. */
  icon?: ReactNode;
}

const Blockquote = forwardRef<HTMLQuoteElement, BlockquoteProps>(
  ({ className, variant, cite, citeUrl, icon, children, ...rest }, ref) => (
    <blockquote
      ref={ref}
      cite={citeUrl}
      className={cn('win-ui', blockquoteVariants({ variant }), className)}
      {...rest}
    >
      <div className="flex items-start gap-3">
        {icon ? (
          <span
            aria-hidden="true"
            className="text-muted-foreground mt-0.5 shrink-0 [&_svg]:size-5"
          >
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 flex-1 space-y-2">
          <div>{children}</div>
          {cite ? (
            <cite className="text-muted-foreground block text-xs font-medium not-italic">
              — {cite}
            </cite>
          ) : null}
        </div>
      </div>
    </blockquote>
  )
);

Blockquote.displayName = 'Blockquote';

export { Blockquote, blockquoteVariants };
export type { BlockquoteProps };
