import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';

interface MenubarItem {
  /** Action label. */
  label: ReactNode;
  /** Shortcut hint shown right-aligned. */
  shortcut?: string;
  /** Leading icon element. */
  icon?: ReactNode;
  /** Disabled state. */
  disabled?: boolean;
  /** Danger/destructive styling. */
  danger?: boolean;
  /** Renders a horizontal divider instead of a button. */
  divider?: boolean;
  /** Click callback. */
  onClick?: () => void;
}

interface MenubarMenu {
  /** Unique identifier for the top-level menu. */
  id: string;
  /** Top-level trigger label. */
  label: ReactNode;
  /** Menu items inside the dropdown. */
  items: MenubarItem[];
}

interface MenubarProps extends HTMLAttributes<HTMLDivElement> {
  /** Top-level menu definitions. */
  menus: MenubarMenu[];
}

/**
 * Windows Fluent 2 desktop-style horizontal Menubar with keyboard navigation across top-level menus,
 * hover-switching when active, and outside-click dismissal.
 */
const Menubar = forwardRef<HTMLDivElement, MenubarProps>(
  ({ className, menus, ...rest }, ref) => {
    const [activeId, setActiveId] = useState<string | null>(null);
    const barRef = useRef<HTMLDivElement | null>(null);
    const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

    useEffect(() => {
      if (!activeId) return;
      const handleOutside = (event: MouseEvent | TouchEvent) => {
        if (barRef.current && !barRef.current.contains(event.target as Node)) {
          setActiveId(null);
        }
      };
      const handleEsc = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          const idx = menus.findIndex((m) => m.id === activeId);
          setActiveId(null);
          if (idx >= 0) triggerRefs.current[idx]?.focus();
        }
      };
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('touchstart', handleOutside);
      document.addEventListener('keydown', handleEsc);
      return () => {
        document.removeEventListener('mousedown', handleOutside);
        document.removeEventListener('touchstart', handleOutside);
        document.removeEventListener('keydown', handleEsc);
      };
    }, [activeId, menus]);

    return (
      <div
        ref={(node) => {
          barRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        role="menubar"
        className={cn(
          'win-ui border-border/80 bg-card/90 shadow-win-xs inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-win-md border p-1 backdrop-blur-md',
          className
        )}
        {...rest}
      >
        {menus.map((menu, index) => {
          const open = activeId === menu.id;
          return (
            <div key={menu.id} className="relative">
              <button
                ref={(el) => {
                  triggerRefs.current[index] = el;
                }}
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setActiveId(open ? null : menu.id)}
                onMouseEnter={() => {
                  if (activeId !== null) setActiveId(menu.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next = (index + 1) % menus.length;
                    triggerRefs.current[next]?.focus();
                    if (activeId !== null) setActiveId(menus[next].id);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prev = (index - 1 + menus.length) % menus.length;
                    triggerRefs.current[prev]?.focus();
                    if (activeId !== null) setActiveId(menus[prev].id);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setActiveId(menu.id);
                  }
                }}
                className={cn(
                  'cursor-pointer rounded-win-sm px-2.5 py-1 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45',
                  open
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-muted'
                )}
              >
                {menu.label}
              </button>

              {open ? (
                <div
                  role="menu"
                  aria-label={
                    typeof menu.label === 'string' ? menu.label : menu.id
                  }
                  className="win-popover-enter border-border/90 bg-popover/95 text-popover-foreground shadow-win-lg absolute top-[calc(100%+6px)] left-0 z-50 min-w-[13rem] rounded-win-md border p-1 backdrop-blur-xl"
                >
                  {menu.items.map((item, itemIdx) =>
                    item.divider ? (
                      <hr
                        key={`div-${itemIdx}`}
                        role="separator"
                        className="border-border/75 my-1 border-0 border-t"
                      />
                    ) : (
                      <button
                        key={itemIdx}
                        type="button"
                        role="menuitem"
                        disabled={item.disabled}
                        onClick={() => {
                          item.onClick?.();
                          setActiveId(null);
                        }}
                        className={cn(
                          'flex w-full cursor-pointer items-center gap-2 rounded-win-sm px-2.5 py-1.5 text-left text-[13px] transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45',
                          item.danger
                            ? 'text-danger hover:bg-danger/10 focus-visible:bg-danger/15'
                            : 'text-popover-foreground hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground'
                        )}
                      >
                        {item.icon ? (
                          <span className="inline-flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5">
                            {item.icon}
                          </span>
                        ) : null}
                        <span className="min-w-0 flex-1 truncate">
                          {item.label}
                        </span>
                        {item.shortcut ? (
                          <span className="ml-auto pl-3 text-[11px] opacity-70">
                            {item.shortcut}
                          </span>
                        ) : null}
                      </button>
                    )
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  }
);

Menubar.displayName = 'Menubar';

export { Menubar };
export type { MenubarProps, MenubarMenu, MenubarItem };
