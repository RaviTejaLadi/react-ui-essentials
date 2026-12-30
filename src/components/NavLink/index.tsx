import {
  forwardRef,
  useState,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type MouseEvent,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
} from 'react';
import { ChevronRight } from "@/internal/icons";
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';

type NavLinkVariant = 'light' | 'filled' | 'subtle';
type NavLinkColor =
  'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info';

/**
 * Class-variance-authority style generator for {@link NavLink}.
 */
const navLinkVariants = cva(
  [
    'group flex w-full min-w-0 items-center gap-2.5 rounded-win-sm px-2.5 py-1.5 text-left text-[13px] font-medium tracking-[-0.01em] select-none',
    'transition-[background-color,color,box-shadow] duration-150 ease-out motion-reduce:transition-none',
    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35',
  ].join(' '),
  {
    variants: {
      variant: {
        light: '',
        filled: '',
        subtle: '',
      },
      color: {
        primary: '',
        secondary: '',
        success: '',
        danger: '',
        warning: '',
        info: '',
      },
      active: {
        true: '',
        false: 'text-foreground/85 hover:bg-muted/80 hover:text-foreground',
      },
      disabled: {
        true: 'pointer-events-none opacity-45',
        false: 'cursor-pointer',
      },
    },
    compoundVariants: [
      {
        variant: 'light',
        color: 'primary',
        active: true,
        class:
          'bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft',
      },
      {
        variant: 'light',
        color: 'secondary',
        active: true,
        class:
          'bg-secondary-soft text-secondary-soft-foreground hover:bg-secondary-soft',
      },
      {
        variant: 'light',
        color: 'success',
        active: true,
        class:
          'bg-success-soft text-success-soft-foreground hover:bg-success-soft',
      },
      {
        variant: 'light',
        color: 'danger',
        active: true,
        class:
          'bg-danger-soft text-danger-soft-foreground hover:bg-danger-soft',
      },
      {
        variant: 'light',
        color: 'warning',
        active: true,
        class:
          'bg-warning-soft text-warning-soft-foreground hover:bg-warning-soft',
      },
      {
        variant: 'light',
        color: 'info',
        active: true,
        class: 'bg-info-soft text-info-soft-foreground hover:bg-info-soft',
      },
      {
        variant: 'filled',
        color: 'primary',
        active: true,
        class: 'bg-primary text-primary-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'secondary',
        active: true,
        class: 'bg-secondary text-secondary-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'success',
        active: true,
        class: 'bg-success text-success-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'danger',
        active: true,
        class: 'bg-danger text-danger-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'warning',
        active: true,
        class: 'bg-warning text-warning-foreground shadow-win-xs',
      },
      {
        variant: 'filled',
        color: 'info',
        active: true,
        class: 'bg-info text-info-foreground shadow-win-xs',
      },
      {
        variant: 'subtle',
        color: 'primary',
        active: true,
        class: 'text-primary font-semibold hover:bg-muted/70',
      },
      {
        variant: 'subtle',
        color: 'secondary',
        active: true,
        class: 'text-foreground font-semibold hover:bg-muted/70',
      },
      {
        variant: 'subtle',
        color: 'success',
        active: true,
        class: 'text-success font-semibold hover:bg-muted/70',
      },
      {
        variant: 'subtle',
        color: 'danger',
        active: true,
        class: 'text-danger font-semibold hover:bg-muted/70',
      },
      {
        variant: 'subtle',
        color: 'warning',
        active: true,
        class: 'text-warning font-semibold hover:bg-muted/70',
      },
      {
        variant: 'subtle',
        color: 'info',
        active: true,
        class: 'text-info font-semibold hover:bg-muted/70',
      },
    ],
    defaultVariants: {
      variant: 'light',
      color: 'primary',
      active: false,
      disabled: false,
    },
  }
);

/**
 * Props for the {@link NavLink} Windows Fluent 2 sidebar navigation item.
 */
interface NavLinkProps
  extends
    Omit<HTMLAttributes<HTMLElement>, 'onChange' | 'onClick' | 'color'>,
    VariantProps<typeof navLinkVariants> {
  /** Primary label rendered in the navigation row. */
  label: ReactNode;
  /** Optional secondary description line displayed below the label. */
  description?: ReactNode;
  /** Optional leading icon or badge element. */
  leftSection?: ReactNode;
  /** Optional trailing icon, count badge, or shortcut hint. */
  rightSection?: ReactNode;
  /** Destination URL. When provided, renders a semantic `<a>` link. */
  href?: string;
  /** Target attribute forwarded when `href` is set. */
  target?: AnchorHTMLAttributes<HTMLAnchorElement>['target'];
  /** Rel attribute forwarded when `href` is set. Safely enforces `noopener noreferrer` for `_blank`. */
  rel?: string;
  /**
   * Highlights the item as the active route and applies `aria-current="page"`.
   * @default false
   */
  active?: boolean;
  /**
   * Visual treatment for the active state.
   * @default 'light'
   */
  variant?: NavLinkVariant;
  /**
   * Semantic accent tint applied in the active state.
   * @default 'primary'
   */
  color?: NavLinkColor;
  /**
   * Disables pointer and keyboard interaction.
   * @default false
   */
  disabled?: boolean;
  /** Controlled expanded state for nested `children`. */
  opened?: boolean;
  /**
   * Initial uncontrolled expanded state for nested `children`.
   * @default false
   */
  defaultOpened?: boolean;
  /** Called when the nested disclosure section expands or collapses. */
  onChange?: (opened: boolean) => void;
  /** Optional click handler on the navigation trigger element. */
  onClick?: MouseEventHandler<HTMLElement>;
  /**
   * Left indentation applied to nested `children` in pixels or CSS length.
   * @default 20
   */
  childrenOffset?: number | string;
  /**
   * Prevents the label and description from wrapping onto multiple lines.
   * @default false
   */
  noWrap?: boolean;
  /** Extra classes for the outer wrapper element. */
  wrapperClassName?: string;
  /** Optional nested `NavLink` items revealed via smooth CSS disclosure. */
  children?: ReactNode;
}

function getSafeRel(
  target: AnchorHTMLAttributes<HTMLAnchorElement>['target'],
  rel: string | undefined
): string | undefined {
  if (target !== '_blank') {
    return rel;
  }
  const tokens = new Set(
    (rel ?? '')
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean)
  );
  tokens.add('noopener');
  tokens.add('noreferrer');
  return Array.from(tokens).join(' ');
}

/**
 * Windows 11-style sidebar navigation item supporting leading/trailing sections,
 * active `aria-current="page"` state, and smooth expandable nested disclosure sections.
 *
 * When both `href` and nested `children` are supplied, the disclosure chevron renders as a
 * sibling button to avoid invalid nested interactive elements.
 *
 * @example
 * ```tsx
 * import { NavLink } from 'win-ui/nav-link';
 * import { Folder } from "@/internal/icons";
 *
 * <NavLink label="Library" leftSection={<Folder className="size-4" />} defaultOpened>
 *   <NavLink label="Documents" href="/docs" active />
 *   <NavLink label="Downloads" href="/downloads" />
 * </NavLink>
 * ```
 */
const NavLink = forwardRef<HTMLElement, NavLinkProps>(
  (
    {
      label,
      description,
      leftSection,
      rightSection,
      href,
      target,
      rel,
      active = false,
      variant = 'light',
      color = 'primary',
      disabled = false,
      opened: controlledOpened,
      defaultOpened = false,
      onChange,
      onClick,
      childrenOffset = 20,
      noWrap = false,
      className,
      wrapperClassName,
      children,
      ...rest
    },
    ref
  ) => {
    const [uncontrolledOpened, setUncontrolledOpened] = useState(defaultOpened);
    const panelId = useStableId('win-navlink-panel');
    const hasChildren = children !== undefined && children !== null;
    const isOpened =
      controlledOpened !== undefined ? controlledOpened : uncontrolledOpened;

    const toggleOpened = () => {
      if (disabled) return;
      const next = !isOpened;
      if (controlledOpened === undefined) {
        setUncontrolledOpened(next);
      }
      onChange?.(next);
    };

    const resolvedOffset =
      typeof childrenOffset === 'number'
        ? `${childrenOffset}px`
        : childrenOffset;

    const content = (
      <>
        {leftSection ? (
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center justify-center opacity-80"
          >
            {leftSection}
          </span>
        ) : null}
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              'win-ui',
              'block leading-snug',
              noWrap ? 'truncate' : 'break-words'
            )}
          >
            {label}
          </span>
          {description ? (
            <span
              className={cn(
                'mt-0.5 block text-[11px] font-normal leading-snug',
                active && variant === 'filled'
                  ? 'text-current opacity-85'
                  : 'text-muted-foreground',
                noWrap ? 'truncate' : 'break-words'
              )}
            >
              {description}
            </span>
          ) : null}
        </span>
        {rightSection ? (
          <span className="inline-flex shrink-0 items-center text-xs opacity-75">
            {rightSection}
          </span>
        ) : null}
      </>
    );

    const chevronIcon = (
      <ChevronRight
        aria-hidden="true"
        className={cn(
          'size-3.5 shrink-0 opacity-65 transition-transform duration-150 ease-out motion-reduce:transition-none',
          isOpened && 'rotate-90'
        )}
      />
    );

    const itemClasses = cn(
      navLinkVariants({ variant, color, active, disabled }),
      className
    );

    let triggerElement: ReactNode;

    if (href && hasChildren) {
      triggerElement = (
        <div
          className={cn(
            'flex w-full min-w-0 items-center gap-0.5 rounded-win-sm',
            navLinkVariants({ variant, color, active, disabled }),
            'p-0',
            className
          )}
          data-active={active ? 'true' : undefined}
        >
          <a
            ref={ref as Ref<HTMLAnchorElement>}
            href={disabled ? undefined : href}
            target={target}
            rel={getSafeRel(target, rel)}
            aria-current={active ? 'page' : undefined}
            aria-disabled={disabled || undefined}
            tabIndex={disabled ? -1 : undefined}
            onClick={
              onClick
                ? (event: MouseEvent<HTMLAnchorElement>) => {
                    if (disabled) {
                      event.preventDefault();
                      return;
                    }
                    onClick(event);
                  }
                : undefined
            }
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-win-sm py-1.5 pl-2.5 pr-1 text-inherit no-underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35"
            {...rest}
          >
            {content}
          </a>
          <button
            type="button"
            disabled={disabled}
            aria-expanded={isOpened}
            aria-controls={panelId}
            aria-label={isOpened ? 'Collapse submenu' : 'Expand submenu'}
            onClick={(event) => {
              event.stopPropagation();
              toggleOpened();
            }}
            className="mr-1 inline-flex size-6 shrink-0 items-center justify-center rounded-win-sm text-current hover:bg-black/5 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35 dark:hover:bg-white/10"
          >
            {chevronIcon}
          </button>
        </div>
      );
    } else if (href) {
      triggerElement = (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          href={disabled ? undefined : href}
          target={target}
          rel={getSafeRel(target, rel)}
          aria-current={active ? 'page' : undefined}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : undefined}
          data-active={active ? 'true' : undefined}
          onClick={
            onClick
              ? (event: MouseEvent<HTMLAnchorElement>) => {
                  if (disabled) {
                    event.preventDefault();
                    return;
                  }
                  onClick(event);
                }
              : undefined
          }
          className={cn(itemClasses, 'no-underline')}
          {...rest}
        >
          {content}
        </a>
      );
    } else {
      triggerElement = (
        <button
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          disabled={disabled}
          aria-current={active ? 'page' : undefined}
          aria-expanded={hasChildren ? isOpened : undefined}
          aria-controls={hasChildren ? panelId : undefined}
          data-active={active ? 'true' : undefined}
          onClick={(event: MouseEvent<HTMLButtonElement>) => {
            onClick?.(event);
            if (!event.defaultPrevented && hasChildren) {
              toggleOpened();
            }
          }}
          className={itemClasses}
          {...rest}
        >
          {content}
          {hasChildren ? chevronIcon : null}
        </button>
      );
    }

    if (!hasChildren) {
      return triggerElement;
    }

    return (
      <div className={cn('w-full min-w-0', wrapperClassName)}>
        {triggerElement}
        <div
          id={panelId}
          data-open={isOpened ? 'true' : 'false'}
          aria-hidden={!isOpened}
          className={cn(
            'win-ui-collapse transition-[grid-template-rows,visibility] duration-200 motion-reduce:transition-none',
            !isOpened && 'invisible'
          )}
        >
          <div className="win-ui-collapse-inner">
            <div
              className="mt-0.5 flex flex-col gap-0.5 border-l border-border/70 pl-2"
              style={{ marginLeft: resolvedOffset }}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

NavLink.displayName = 'NavLink';

export { NavLink, navLinkVariants };
export type { NavLinkProps, NavLinkVariant, NavLinkColor };
