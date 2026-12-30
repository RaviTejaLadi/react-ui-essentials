import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { ChevronRight } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { useMergedRef } from '@/hooks/useMergedRef';

type MenuPosition = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

interface MenuContextValue {
  opened: boolean;
  setOpened: (next: boolean) => void;
  closeOnItemClick: boolean;
  position: MenuPosition;
  menuId: string;
  triggerRef: React.MutableRefObject<HTMLElement | null>;
  dropdownRef: React.MutableRefObject<HTMLDivElement | null>;
}

const MenuContext = createContext<MenuContextValue | null>(null);

function useMenuContext(name: string): MenuContextValue {
  const ctx = useContext(MenuContext);
  if (!ctx) {
    throw new Error(`${name} must be rendered inside <Menu>.`);
  }
  return ctx;
}

interface MenuProps {
  /** Controlled open state. */
  opened?: boolean;
  /** Uncontrolled initial state. @default false */
  defaultOpened?: boolean;
  /** Open state callback. */
  onChange?: (opened: boolean) => void;
  /** Close menu after clicking an item. @default true */
  closeOnItemClick?: boolean;
  /** Dropdown placement. @default 'bottom-start' */
  position?: MenuPosition;
  className?: string;
  children: ReactNode;
}

/**
 * Accessible Windows Fluent 2-styled Menu with keyboard navigation (ArrowUp/Down, Home/End, Escape),
 * labels, dividers, shortcuts, and nested submenus.
 */
const Menu = ({
  opened: openedProp,
  defaultOpened = false,
  onChange,
  closeOnItemClick = true,
  position = 'bottom-start',
  className,
  children,
}: MenuProps) => {
  const [uncontrolled, setUncontrolled] = useState(defaultOpened);
  const isControlled = openedProp !== undefined;
  const opened = isControlled ? openedProp : uncontrolled;
  const menuId = useStableId('win-menu');
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const setOpened = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next);
      onChange?.(next);
    },
    [isControlled, onChange]
  );

  useEffect(() => {
    if (!opened) return;
    const onPointer = (event: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpened(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpened(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('touchstart', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('touchstart', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [opened, setOpened]);

  return (
    <MenuContext.Provider
      value={{
        opened,
        setOpened,
        closeOnItemClick,
        position,
        menuId,
        triggerRef,
        dropdownRef,
      }}
    >
      <span
        ref={rootRef}
        className={cn(
          'win-ui',
          'relative inline-flex items-center',
          className
        )}
      >
        {children}
      </span>
    </MenuContext.Provider>
  );
};

Menu.displayName = 'Menu';

interface MenuTargetProps {
  children: ReactElement;
}

const MenuTarget = ({ children }: MenuTargetProps) => {
  const { opened, setOpened, menuId, triggerRef } =
    useMenuContext('MenuTarget');

  if (!isValidElement<Record<string, unknown>>(children)) return null;

  const existingClick = children.props.onClick as
    ((e: React.MouseEvent) => void) | undefined;
  const existingKeyDown = children.props.onKeyDown as
    ((e: React.KeyboardEvent) => void) | undefined;

  return cloneElement(
    children as ReactElement<Record<string, unknown>>,
    // eslint-disable-next-line react-hooks/refs
    {
      ref: (node: HTMLElement | null) => {
        triggerRef.current = node;
      },
      'aria-haspopup': 'menu',
      'aria-expanded': opened,
      'aria-controls': opened ? menuId : undefined,
      onClick: (event: React.MouseEvent) => {
        existingClick?.(event);
        if (!event.defaultPrevented) {
          setOpened(!opened);
        }
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        existingKeyDown?.(event);
        if (
          !event.defaultPrevented &&
          (event.key === 'ArrowDown' || event.key === 'ArrowUp')
        ) {
          event.preventDefault();
          setOpened(true);
        }
      },
    }
  );
};

MenuTarget.displayName = 'MenuTarget';

const MENU_POS_CLASSES: Record<MenuPosition, string> = {
  'bottom-start': 'top-[calc(100%+6px)] left-0',
  'bottom-end': 'top-[calc(100%+6px)] right-0',
  'top-start': 'bottom-[calc(100%+6px)] left-0',
  'top-end': 'bottom-[calc(100%+6px)] right-0',
};

type MenuDropdownProps = HTMLAttributes<HTMLDivElement>;

const MenuDropdown = forwardRef<HTMLDivElement, MenuDropdownProps>(
  ({ className, onKeyDown, children, ...rest }, ref) => {
    const { opened, menuId, position, dropdownRef } =
      useMenuContext('MenuDropdown');
    const mergedRef = useMergedRef(dropdownRef, ref);

    useEffect(() => {
      if (!opened || !dropdownRef.current) return;
      const first = dropdownRef.current.querySelector<HTMLElement>(
        '[role="menuitem"]:not([disabled])'
      );
      first?.focus();
    }, [opened, dropdownRef]);

    if (!opened) return null;

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || !dropdownRef.current) return;

      const items = Array.from(
        dropdownRef.current.querySelectorAll<HTMLElement>(
          ':scope > [role="menuitem"]:not([disabled]), :scope > div > [role="menuitem"]:not([disabled])'
        )
      );
      if (items.length === 0) return;

      const idx = items.indexOf(document.activeElement as HTMLElement);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[(idx - 1 + items.length) % items.length]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    return (
      <div
        ref={mergedRef}
        id={menuId}
        role="menu"
        aria-orientation="vertical"
        onKeyDown={handleKeyDown}
        className={cn(
          'win-popover-enter border-border/90 bg-popover/95 text-popover-foreground shadow-win-lg absolute z-50 min-w-[13rem] rounded-win-md border p-1 backdrop-blur-xl',
          MENU_POS_CLASSES[position],
          className
        )}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

MenuDropdown.displayName = 'MenuDropdown';

type MenuLabelProps = HTMLAttributes<HTMLDivElement>;

const MenuLabel = forwardRef<HTMLDivElement, MenuLabelProps>(
  ({ className, ...rest }, ref) => (
    <div
      ref={ref}
      role="presentation"
      className={cn(
        'text-muted-foreground px-2.5 py-1.5 text-[11px] font-semibold tracking-wider uppercase',
        className
      )}
      {...rest}
    />
  )
);

MenuLabel.displayName = 'MenuLabel';

interface MenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Leading icon element. */
  leftSection?: ReactNode;
  /** Trailing shortcut or badge element. */
  rightSection?: ReactNode;
  /** Danger/destructive styling. @default false */
  danger?: boolean;
  /** Override menu close-on-click behavior for this item. */
  closeMenuOnClick?: boolean;
}

const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(
  (
    {
      className,
      leftSection,
      rightSection,
      danger = false,
      closeMenuOnClick,
      onClick,
      disabled,
      children,
      ...rest
    },
    ref
  ) => {
    const { setOpened, closeOnItemClick } = useMenuContext('MenuItem');

    return (
      <button
        ref={ref}
        type="button"
        role="menuitem"
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event);
          if (
            !event.defaultPrevented &&
            (closeMenuOnClick ?? closeOnItemClick)
          ) {
            setOpened(false);
          }
        }}
        className={cn(
          'flex w-full cursor-pointer items-center gap-2 rounded-win-sm px-2.5 py-1.5 text-left text-[13px] transition-colors',
          'focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45',
          danger
            ? 'text-danger hover:bg-danger/10 focus-visible:bg-danger/15'
            : 'text-popover-foreground hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground',
          className
        )}
        {...rest}
      >
        {leftSection ? (
          <span className="inline-flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5">
            {leftSection}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {rightSection ? (
          <span className="ml-auto pl-3 text-[11px] opacity-70">
            {rightSection}
          </span>
        ) : null}
      </button>
    );
  }
);

MenuItem.displayName = 'MenuItem';

type MenuDividerProps = HTMLAttributes<HTMLHRElement>;

const MenuDivider = forwardRef<HTMLHRElement, MenuDividerProps>(
  ({ className, ...rest }, ref) => (
    <hr
      ref={ref}
      role="separator"
      className={cn('border-border/75 my-1 border-0 border-t', className)}
      {...rest}
    />
  )
);

MenuDivider.displayName = 'MenuDivider';

interface MenuSubProps {
  /** Submenu trigger label. */
  label: ReactNode;
  /** Optional leading icon. */
  leftSection?: ReactNode;
  children: ReactNode;
}

const MenuSub = ({ label, leftSection, children }: MenuSubProps) => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            setOpen(true);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            setOpen(false);
          }
        }}
        className="text-popover-foreground hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground flex w-full cursor-pointer items-center gap-2 rounded-win-sm px-2.5 py-1.5 text-left text-[13px] transition-colors focus-visible:outline-none"
      >
        {leftSection ? (
          <span className="inline-flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5">
            {leftSection}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <ChevronRight
          className="ml-auto size-3.5 opacity-75"
          aria-hidden="true"
        />
      </button>
      {open ? (
        <div
          role="menu"
          className="win-popover-enter border-border/90 bg-popover/95 text-popover-foreground shadow-win-lg mt-1 ml-3 rounded-win-md border p-1 backdrop-blur-xl sm:absolute sm:top-0 sm:left-[calc(100%+4px)] sm:z-50 sm:mt-0 sm:ml-0 sm:min-w-[11rem] sm:max-w-[calc(100vw-2rem)]"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
};

MenuSub.displayName = 'MenuSub';

Menu.Target = MenuTarget;
Menu.Dropdown = MenuDropdown;
Menu.Label = MenuLabel;
Menu.Item = MenuItem;
Menu.Divider = MenuDivider;
Menu.Sub = MenuSub;

export {
  Menu,
  MenuTarget,
  MenuDropdown,
  MenuLabel,
  MenuItem,
  MenuDivider,
  MenuSub,
};
export type {
  MenuProps,
  MenuTargetProps,
  MenuDropdownProps,
  MenuLabelProps,
  MenuItemProps,
  MenuDividerProps,
  MenuSubProps,
  MenuPosition,
};
