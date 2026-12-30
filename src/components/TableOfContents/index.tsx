import {
  forwardRef,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';

type TableOfContentsSize = 'sm' | 'md';
type TableOfContentsColor = 'primary' | 'secondary' | 'neutral';

/**
 * Descriptor for a single entry inside {@link TableOfContents}.
 */
interface TableOfContentsLink {
  /** Target element ID (without leading `#`). */
  id: string;
  /** Visible text or node rendered in the outline. */
  label: ReactNode;
  /**
   * Heading nesting level used to compute left indentation.
   * @default 1
   */
  depth?: number;
  /** Optional explicit `href`; defaults to `#${id}`. */
  href?: string;
  /** Disables interaction for this item. @default false */
  disabled?: boolean;
}

/**
 * Props for the {@link TableOfContents} component.
 */
interface TableOfContentsProps extends HTMLAttributes<HTMLElement> {
  /**
   * Explicit list of links. When omitted, headings matching `selector` are
   * discovered automatically from `scrollContainer` or `document`.
   */
  links?: TableOfContentsLink[];
  /**
   * CSS selector used for auto-discovering headings when `links` is omitted.
   * @default 'h2, h3, h4'
   */
  selector?: string;
  /** Controlled active heading ID. */
  activeId?: string;
  /** Initial active heading ID for uncontrolled usage. */
  defaultActiveId?: string;
  /** Called whenever the active heading changes via click or scroll-spy. */
  onActiveChange?: (id: string) => void;
  /** Called when an outline link is clicked. */
  onLinkClick?: (
    link: TableOfContentsLink,
    event: MouseEvent<HTMLAnchorElement>
  ) => void;
  /**
   * Enables `IntersectionObserver` scroll-spy tracking of visible headings.
   * @default true
   */
  scrollSpy?: boolean;
  /**
   * `IntersectionObserver` `rootMargin` option.
   * @default '0px 0px -70% 0px'
   */
  rootMargin?: string;
  /**
   * `IntersectionObserver` `threshold` option.
   * @default 0
   */
  threshold?: number | number[];
  /** Optional scroll container element scoped for auto-discovery and scroll-spy. */
  scrollContainer?: HTMLElement | null;
  /** Optional top offset in pixels applied when scrolling to a target heading. */
  offsetTop?: number;
  /** Optional heading displayed above the outline list. */
  heading?: ReactNode;
  /**
   * Text scale preset.
   * @default 'sm'
   */
  size?: TableOfContentsSize;
  /**
   * Horizontal indentation increment per nesting level in pixels.
   * @default 14
   */
  depthIndent?: number;
  /**
   * Active indicator accent color.
   * @default 'primary'
   */
  color?: TableOfContentsColor;
}

const ACTIVE_COLOR_CLASSES: Record<TableOfContentsColor, string> = {
  primary: 'border-primary text-primary-soft-foreground font-medium',
  secondary: 'border-secondary text-foreground font-medium',
  neutral: 'border-foreground text-foreground font-medium',
};

function prefersReducedMotion(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Windows Fluent 2 documentation-style outline navigation with optional `IntersectionObserver`
 * scroll-spy, active left indicator rail, nested indentation, and reduced-motion-safe smooth scrolling.
 *
 * @example
 * ```tsx
 * import { TableOfContents } from 'win-ui/table-of-contents';
 *
 * <TableOfContents
 *   heading="On this page"
 *   links={[
 *     { id: 'overview', label: 'Overview', depth: 1 },
 *     { id: 'usage', label: 'Usage', depth: 2 },
 *   ]}
 * />
 * ```
 */
const TableOfContents = forwardRef<HTMLElement, TableOfContentsProps>(
  (
    {
      links,
      selector = 'h2, h3, h4',
      activeId: controlledActiveId,
      defaultActiveId,
      onActiveChange,
      onLinkClick,
      scrollSpy = true,
      rootMargin = '0px 0px -70% 0px',
      threshold = 0,
      scrollContainer = null,
      offsetTop = 0,
      heading,
      size = 'sm',
      depthIndent = 14,
      color = 'primary',
      'aria-label': ariaLabel = 'Table of contents',
      className,
      ...rest
    },
    ref
  ) => {
    const [discoveredLinks, setDiscoveredLinks] = useState<
      TableOfContentsLink[]
    >([]);
    const [uncontrolledActiveId, setUncontrolledActiveId] = useState<
      string | undefined
    >(defaultActiveId);

    useEffect(() => {
      if (links || typeof document === 'undefined') {
        return;
      }
      const root = scrollContainer ?? document;
      const elements = Array.from(root.querySelectorAll<HTMLElement>(selector));
      const collected: TableOfContentsLink[] = elements
        .filter((el) => Boolean(el.id))
        .map((el) => {
          const levelMatch = el.tagName.match(/^H([1-6])$/i);
          return {
            id: el.id,
            label: el.textContent?.trim() || el.id,
            depth: levelMatch ? Number(levelMatch[1]) : 1,
          };
        });
      setDiscoveredLinks(collected);
    }, [links, selector, scrollContainer]);

    const resolvedLinks = useMemo(
      () => links ?? discoveredLinks,
      [links, discoveredLinks]
    );

    const minDepth = useMemo(() => {
      if (!resolvedLinks.length) return 1;
      return Math.min(...resolvedLinks.map((item) => item.depth ?? 1));
    }, [resolvedLinks]);

    const activeId =
      controlledActiveId !== undefined
        ? controlledActiveId
        : (uncontrolledActiveId ?? resolvedLinks[0]?.id);

    useEffect(() => {
      if (
        !scrollSpy ||
        !resolvedLinks.length ||
        typeof IntersectionObserver === 'undefined' ||
        typeof document === 'undefined'
      ) {
        return;
      }

      const targets = resolvedLinks
        .map((link) => document.getElementById(link.id))
        .filter((el): el is HTMLElement => el !== null);

      if (!targets.length) {
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort(
              (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
            );

          if (visible[0]?.target.id) {
            const nextId = visible[0].target.id;
            if (controlledActiveId === undefined) {
              setUncontrolledActiveId(nextId);
            }
            onActiveChange?.(nextId);
          }
        },
        {
          root: scrollContainer,
          rootMargin,
          threshold,
        }
      );

      targets.forEach((target) => observer.observe(target));
      return () => observer.disconnect();
    }, [
      scrollSpy,
      resolvedLinks,
      scrollContainer,
      rootMargin,
      threshold,
      controlledActiveId,
      onActiveChange,
    ]);

    const handleClick = (
      link: TableOfContentsLink,
      event: MouseEvent<HTMLAnchorElement>
    ) => {
      if (link.disabled) {
        event.preventDefault();
        return;
      }

      onLinkClick?.(link, event);
      if (event.defaultPrevented) {
        return;
      }

      if (controlledActiveId === undefined) {
        setUncontrolledActiveId(link.id);
      }
      onActiveChange?.(link.id);

      if (typeof document !== 'undefined') {
        const target = document.getElementById(link.id);
        if (target) {
          event.preventDefault();
          const behavior: ScrollBehavior = prefersReducedMotion()
            ? 'auto'
            : 'smooth';

          if (offsetTop > 0 && typeof window !== 'undefined') {
            const top =
              target.getBoundingClientRect().top + window.scrollY - offsetTop;
            window.scrollTo?.({ top, behavior });
          } else {
            target.scrollIntoView?.({ behavior, block: 'start' });
          }
        }
      }
    };

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        className={cn('win-ui', 'w-full min-w-0', className)}
        {...rest}
      >
        {heading ? (
          <div className="mb-2 text-xs font-semibold tracking-[0.02em] text-muted-foreground">
            {heading}
          </div>
        ) : null}
        <ul className="m-0 list-none border-l border-border/80 p-0">
          {resolvedLinks.map((link) => {
            const isActive = link.id === activeId;
            const depth = Math.max(0, (link.depth ?? 1) - minDepth);
            const paddingLeft = 12 + depth * depthIndent;

            return (
              <li key={link.id}>
                <a
                  href={link.href ?? `#${link.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  aria-disabled={link.disabled || undefined}
                  tabIndex={link.disabled ? -1 : undefined}
                  onClick={(event) => handleClick(link, event)}
                  style={{ paddingLeft: `${paddingLeft}px` }}
                  className={cn(
                    '-ml-px block border-l-2 py-1 pr-2 leading-snug no-underline transition-colors duration-150 ease-out motion-reduce:transition-none',
                    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35 focus-visible:rounded-r-md',
                    size === 'sm' ? 'text-[13px]' : 'text-sm',
                    isActive
                      ? ACTIVE_COLOR_CLASSES[color]
                      : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground',
                    link.disabled && 'pointer-events-none opacity-45'
                  )}
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }
);

TableOfContents.displayName = 'TableOfContents';

export { TableOfContents };
export type {
  TableOfContentsProps,
  TableOfContentsLink,
  TableOfContentsSize,
  TableOfContentsColor,
};
