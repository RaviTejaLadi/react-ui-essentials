import { cn } from '@/utils';

/**
 * Props for the {@link DotSeparator} inline metadata divider.
 */
interface DotSeparatorProps {
  /** Additional CSS classes applied to the separator `<span>`. */
  className?: string;
}

/**
 * Crisp inline middle-dot separator (`·`) marked `aria-hidden` for metadata rows and toolbars.
 *
 * @example
 * ```tsx
 * <span>v3.2.2</span>
 * <DotSeparator />
 * <span>MIT License</span>
 * ```
 */
const DotSeparator = ({ className }: DotSeparatorProps) => (
  <span
    aria-hidden="true"
    className={cn(
      'win-ui',
      'mx-1.5 inline-block select-none align-middle text-muted-foreground/60',
      className
    )}
  >
    ·
  </span>
);

DotSeparator.displayName = 'DotSeparator';

export { DotSeparator };
export type { DotSeparatorProps };
