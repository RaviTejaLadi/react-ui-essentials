import * as React from 'react';
import { Check, Search } from 'lucide-react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { useMergedRef } from '@/hooks/useMergedRef';

interface ComboboxContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  value?: string;
  selectOption: (optionValue: string) => void;
  searchValue: string;
  setSearchValue: (next: string) => void;
  disabled: boolean;
  loop: boolean;
  listboxId: string;
  activeOptionId: string | undefined;
  setActiveOptionId: (id: string | undefined) => void;
  rootRef: React.RefObject<HTMLDivElement | null>;
  targetRef: React.RefObject<HTMLElement | null>;
  controlRef: React.RefObject<HTMLInputElement | null>;
  listboxRef: React.RefObject<HTMLDivElement | null>;
  searchRef: React.RefObject<HTMLInputElement | null>;
  registerTarget: (node: HTMLElement | null) => void;
  registerControl: (node: HTMLInputElement | null) => void;
  registerListbox: (node: HTMLDivElement | null) => void;
  registerSearch: (node: HTMLInputElement | null) => void;
  moveActive: (direction: 1 | -1 | 'home' | 'end') => void;
  submitActive: () => boolean;
  closeAndRestoreFocus: () => void;
}

const ComboboxContext = React.createContext<ComboboxContextValue | null>(null);

function useComboboxContext(): ComboboxContextValue {
  const ctx = React.useContext(ComboboxContext);
  if (!ctx) {
    throw new Error(
      'Combobox compound components must be used within Combobox.'
    );
  }
  return ctx;
}

function getEnabledOptions(listbox: HTMLElement | null): HTMLElement[] {
  if (!listbox) return [];
  return Array.from(
    listbox.querySelectorAll<HTMLElement>(
      '[data-combobox-option][role="option"]:not([aria-disabled="true"])'
    )
  );
}

/**
 * Props for the {@link Combobox} root provider.
 */
interface ComboboxProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Controlled open state of the dropdown panel. */
  open?: boolean;
  /** Initial open state for uncontrolled usage. @default false */
  defaultOpen?: boolean;
  /** Called whenever the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Controlled selected option value. */
  value?: string;
  /** Initial selected value for uncontrolled usage. */
  defaultValue?: string;
  /** Called when an option value is selected. */
  onValueChange?: (value: string) => void;
  /** Called whenever an option is submitted (via click or Enter). */
  onOptionSubmit?: (value: string) => void;
  /** Controlled query string for {@link ComboboxSearch} or {@link ComboboxInput}. */
  searchValue?: string;
  /** Initial query string for uncontrolled usage. @default '' */
  defaultSearchValue?: string;
  /** Called when the search query changes. */
  onSearchChange?: (search: string) => void;
  /** Closes the dropdown automatically after selecting an option. @default true */
  closeOnSelect?: boolean;
  /** Disables opening and interaction. @default false */
  disabled?: boolean;
  /** Wraps keyboard navigation from last to first option and vice versa. @default true */
  loop?: boolean;
}

/**
 * Props for {@link ComboboxInput}.
 */
interface ComboboxInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'size'
> {
  /** Marks the input invalid with danger styling. @default false */
  invalid?: boolean;
  /** Optional leading icon or adornment. */
  leftElement?: React.ReactNode;
  /** Optional trailing icon or adornment. */
  rightElement?: React.ReactNode;
  /** Extra classes for the outer wrapper when adornments are rendered. */
  wrapperClassName?: string;
}

/**
 * Props for {@link ComboboxTarget}.
 */
type ComboboxTargetProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Props for {@link ComboboxDropdown}.
 */
type ComboboxDropdownProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Props for {@link ComboboxOptions}.
 */
type ComboboxOptionsProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Props for {@link ComboboxOption}.
 */
interface ComboboxOptionProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Option value emitted on selection. */
  value: string;
  /** Prevents highlighting or selecting this option. @default false */
  disabled?: boolean;
  /** Shows a checkmark indicator when the option is selected. @default true */
  showCheck?: boolean;
}

/**
 * Props for {@link ComboboxGroup}.
 */
interface ComboboxGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible group heading rendered above nested options. */
  label?: React.ReactNode;
}

/**
 * Props for {@link ComboboxEmpty}.
 */
type ComboboxEmptyProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Props for {@link ComboboxSearch}.
 */
type ComboboxSearchProps = React.InputHTMLAttributes<HTMLInputElement>;

/**
 * Headless-friendly styled primitive suite implementing the WAI-ARIA Combobox pattern
 * (`role="combobox"`, `role="listbox"`, `role="option"`, `aria-activedescendant`) with full
 * Arrow/Home/End/Enter/Escape keyboard navigation and macOS popover styling.
 *
 * @example
 * ```tsx
 * <Combobox onOptionSubmit={(val) => setValue(val)}>
 *   <Combobox.Target>
 *     <Combobox.Input placeholder="Pick a framework..." />
 *   </Combobox.Target>
 *   <Combobox.Dropdown>
 *     <Combobox.Options>
 *       <Combobox.Option value="react">React</Combobox.Option>
 *       <Combobox.Option value="vue">Vue</Combobox.Option>
 *     </Combobox.Options>
 *   </Combobox.Dropdown>
 * </Combobox>
 * ```
 */
const ComboboxBase = React.forwardRef<HTMLDivElement, ComboboxProps>(
  (
    {
      children,
      className,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      value: valueProp,
      defaultValue,
      onValueChange,
      onOptionSubmit,
      searchValue: searchProp,
      defaultSearchValue = '',
      onSearchChange,
      closeOnSelect = true,
      disabled = false,
      loop = true,
      ...props
    },
    ref
  ) => {
    const baseId = useStableId('win-combobox');
    const listboxId = `${baseId}-listbox`;

    const rootRef = React.useRef<HTMLDivElement>(null);
    const mergedRef = useMergedRef(rootRef, ref);
    const targetRef = React.useRef<HTMLElement | null>(null);
    const controlRef = React.useRef<HTMLInputElement | null>(null);
    const listboxRef = React.useRef<HTMLDivElement | null>(null);
    const searchRef = React.useRef<HTMLInputElement | null>(null);

    const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
    const [internalValue, setInternalValue] = React.useState<
      string | undefined
    >(defaultValue);
    const [internalSearch, setInternalSearch] =
      React.useState(defaultSearchValue);
    const [activeOptionId, setActiveOptionId] = React.useState<
      string | undefined
    >(undefined);

    const isOpenControlled = openProp !== undefined;
    const open = isOpenControlled ? openProp : internalOpen;

    const isValueControlled = valueProp !== undefined;
    const value = isValueControlled ? valueProp : internalValue;

    const isSearchControlled = searchProp !== undefined;
    const searchValue = isSearchControlled ? searchProp : internalSearch;

    const setOpen = React.useCallback(
      (next: boolean) => {
        if (disabled && next) return;
        if (!isOpenControlled) {
          setInternalOpen(next);
        }
        if (!next) {
          setActiveOptionId(undefined);
        }
        onOpenChange?.(next);
      },
      [disabled, isOpenControlled, onOpenChange]
    );

    const setSearchValue = React.useCallback(
      (next: string) => {
        if (!isSearchControlled) {
          setInternalSearch(next);
        }
        onSearchChange?.(next);
      },
      [isSearchControlled, onSearchChange]
    );

    const closeAndRestoreFocus = React.useCallback(() => {
      setOpen(false);
      const focusTarget =
        controlRef.current ??
        targetRef.current?.querySelector<HTMLElement>(
          'button, input, [tabindex]'
        ) ??
        targetRef.current;
      focusTarget?.focus();
    }, [setOpen]);

    const selectOption = React.useCallback(
      (optionValue: string) => {
        if (disabled) return;
        if (!isValueControlled) {
          setInternalValue(optionValue);
        }
        onValueChange?.(optionValue);
        onOptionSubmit?.(optionValue);
        if (closeOnSelect) {
          if (searchRef.current && !controlRef.current) {
            closeAndRestoreFocus();
          } else {
            setOpen(false);
          }
        }
      },
      [
        disabled,
        isValueControlled,
        onValueChange,
        onOptionSubmit,
        closeOnSelect,
        closeAndRestoreFocus,
        setOpen,
      ]
    );

    const moveActive = React.useCallback(
      (direction: 1 | -1 | 'home' | 'end') => {
        const options = getEnabledOptions(listboxRef.current);
        if (options.length === 0) {
          setActiveOptionId(undefined);
          return;
        }

        let targetEl: HTMLElement | undefined;
        if (direction === 'home') {
          targetEl = options[0];
        } else if (direction === 'end') {
          targetEl = options[options.length - 1];
        } else {
          const currentIndex = options.findIndex(
            (el) => el.id === activeOptionId
          );
          if (currentIndex < 0) {
            targetEl =
              direction === 1 ? options[0] : options[options.length - 1];
          } else {
            const nextIndex = currentIndex + direction;
            if (nextIndex < 0) {
              targetEl = loop ? options[options.length - 1] : options[0];
            } else if (nextIndex >= options.length) {
              targetEl = loop ? options[0] : options[options.length - 1];
            } else {
              targetEl = options[nextIndex];
            }
          }
        }

        if (targetEl?.id) {
          setActiveOptionId(targetEl.id);
          if (typeof targetEl.scrollIntoView === 'function') {
            targetEl.scrollIntoView({ block: 'nearest' });
          }
        }
      },
      [activeOptionId, loop]
    );

    const submitActive = React.useCallback(() => {
      if (!activeOptionId) return false;
      const options = getEnabledOptions(listboxRef.current);
      const active = options.find((el) => el.id === activeOptionId);
      const optionValue = active?.getAttribute('data-value');
      if (optionValue !== null && optionValue !== undefined) {
        selectOption(optionValue);
        return true;
      }
      return false;
    }, [activeOptionId, selectOption]);

    const registerTarget = React.useCallback((node: HTMLElement | null) => {
      targetRef.current = node;
    }, []);
    const registerControl = React.useCallback(
      (node: HTMLInputElement | null) => {
        controlRef.current = node;
      },
      []
    );
    const registerListbox = React.useCallback((node: HTMLDivElement | null) => {
      listboxRef.current = node;
    }, []);
    const registerSearch = React.useCallback(
      (node: HTMLInputElement | null) => {
        searchRef.current = node;
      },
      []
    );

    React.useEffect(() => {
      if (!open) return;

      const handlePointerDown = (event: PointerEvent) => {
        if (!rootRef.current?.contains(event.target as Node)) {
          setOpen(false);
        }
      };

      const handleFocusIn = (event: FocusEvent) => {
        if (!rootRef.current?.contains(event.target as Node)) {
          setOpen(false);
        }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          closeAndRestoreFocus();
        }
      };

      document.addEventListener('pointerdown', handlePointerDown);
      document.addEventListener('focusin', handleFocusIn);
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('pointerdown', handlePointerDown);
        document.removeEventListener('focusin', handleFocusIn);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }, [open, setOpen, closeAndRestoreFocus]);

    const contextValue = React.useMemo<ComboboxContextValue>(
      () => ({
        open,
        setOpen,
        value,
        selectOption,
        searchValue,
        setSearchValue,
        disabled,
        loop,
        listboxId,
        activeOptionId,
        setActiveOptionId,
        rootRef,
        targetRef,
        controlRef,
        listboxRef,
        searchRef,
        registerTarget,
        registerControl,
        registerListbox,
        registerSearch,
        moveActive,
        submitActive,
        closeAndRestoreFocus,
      }),
      [
        open,
        setOpen,
        value,
        selectOption,
        searchValue,
        setSearchValue,
        disabled,
        loop,
        listboxId,
        activeOptionId,
        registerTarget,
        registerControl,
        registerListbox,
        registerSearch,
        moveActive,
        submitActive,
        closeAndRestoreFocus,
      ]
    );

    return (
      <ComboboxContext.Provider value={contextValue}>
        <div
          ref={mergedRef}
          className={cn('win-ui relative w-full min-w-0', className)}
          {...props}
        >
          {children}
        </div>
      </ComboboxContext.Provider>
    );
  }
);

/**
 * Anchor wrapper around the combobox trigger or {@link ComboboxInput}.
 */
const ComboboxTarget = React.forwardRef<HTMLDivElement, ComboboxTargetProps>(
  ({ className, children, ...props }, ref) => {
    const { registerTarget } = useComboboxContext();
    const localRef = React.useRef<HTMLDivElement>(null);
    const mergedRef = useMergedRef(localRef, ref);

    React.useEffect(() => {
      registerTarget(localRef.current);
      return () => registerTarget(null);
    }, [registerTarget]);

    return (
      <div
        ref={mergedRef}
        data-combobox-target=""
        className={cn('win-ui relative w-full min-w-0', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

/**
 * Accessible `<input role="combobox">` wired to the enclosing {@link Combobox} listbox.
 */
const ComboboxInput = React.forwardRef<HTMLInputElement, ComboboxInputProps>(
  (
    {
      className,
      wrapperClassName,
      invalid = false,
      disabled,
      leftElement,
      rightElement,
      onChange,
      onKeyDown,
      onFocus,
      ...props
    },
    ref
  ) => {
    const {
      open,
      setOpen,
      disabled: contextDisabled,
      listboxId,
      activeOptionId,
      registerControl,
      moveActive,
      submitActive,
      setSearchValue,
      closeAndRestoreFocus,
    } = useComboboxContext();
    const localRef = React.useRef<HTMLInputElement>(null);
    const mergedRef = useMergedRef(localRef, ref);
    const resolvedDisabled = disabled ?? contextDisabled;

    React.useEffect(() => {
      registerControl(localRef.current);
      return () => registerControl(null);
    }, [registerControl]);

    const inputEl = (
      <input
        ref={mergedRef}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={open ? activeOptionId : undefined}
        aria-invalid={invalid ? true : props['aria-invalid']}
        disabled={resolvedDisabled}
        onChange={(event) => {
          onChange?.(event);
          setSearchValue(event.target.value);
          if (!open && !resolvedDisabled) {
            setOpen(true);
          }
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (!event.defaultPrevented && !resolvedDisabled) {
            setOpen(true);
          }
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || resolvedDisabled) return;

          if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (!open) {
              setOpen(true);
            } else {
              moveActive(1);
            }
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (!open) {
              setOpen(true);
            } else {
              moveActive(-1);
            }
          } else if (event.key === 'Home' && open) {
            event.preventDefault();
            moveActive('home');
          } else if (event.key === 'End' && open) {
            event.preventDefault();
            moveActive('end');
          } else if (event.key === 'Enter' && open) {
            if (submitActive()) {
              event.preventDefault();
            }
          } else if (event.key === 'Escape' && open) {
            event.preventDefault();
            event.stopPropagation();
            closeAndRestoreFocus();
          }
        }}
        className={cn(
          'h-8 w-full min-w-0 rounded-[7px] border border-input bg-card px-3 text-[13px] text-foreground shadow-win-xs placeholder:text-muted-foreground',
          'transition-[border-color,background-color,box-shadow] duration-150 ease-out',
          'hover:border-muted-foreground/45 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/25',
          'disabled:cursor-not-allowed disabled:opacity-45',
          invalid &&
            'border-danger focus-visible:border-danger focus-visible:ring-danger/25',
          leftElement ? 'pl-8' : '',
          rightElement ? 'pr-8' : '',
          className
        )}
        {...props}
      />
    );

    if (!leftElement && !rightElement) return inputEl;

    return (
      <div
        className={cn(
          'relative flex w-full min-w-0 items-center',
          wrapperClassName
        )}
      >
        {leftElement ? (
          <span
            aria-hidden="true"
            className="text-muted-foreground pointer-events-none absolute left-2.5 flex items-center justify-center [&_svg]:size-[1em]"
          >
            {leftElement}
          </span>
        ) : null}
        {inputEl}
        {rightElement ? (
          <span className="absolute right-2 flex items-center justify-center">
            {rightElement}
          </span>
        ) : null}
      </div>
    );
  }
);

/**
 * Floating popover panel hosting {@link ComboboxSearch} and {@link ComboboxOptions}.
 * Flips upward automatically when near the bottom of the viewport.
 */
const ComboboxDropdown = React.forwardRef<
  HTMLDivElement,
  ComboboxDropdownProps
>(({ className, children, ...props }, ref) => {
  const { open, rootRef, searchRef, controlRef } = useComboboxContext();
  const [openUpward, setOpenUpward] = React.useState(false);

  React.useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const root = rootRef.current;
    if (root) {
      const rect = root.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUpward(spaceBelow < 220 && spaceAbove > spaceBelow);
    }
    if (searchRef.current && !controlRef.current) {
      searchRef.current.focus({ preventScroll: true });
    }
  }, [open, rootRef, searchRef, controlRef]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className={cn(
        'win-popover-enter absolute left-0 z-50 w-full max-w-[calc(100vw-1rem)] overflow-hidden rounded-[10px] border border-border/80 bg-popover/95 p-1 text-popover-foreground shadow-win-popover backdrop-blur-xl',
        openUpward ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

/**
 * Scrollable `role="listbox"` container for {@link ComboboxOption} entries.
 */
const ComboboxOptions = React.forwardRef<HTMLDivElement, ComboboxOptionsProps>(
  ({ className, children, ...props }, ref) => {
    const { listboxId, registerListbox } = useComboboxContext();
    const localRef = React.useRef<HTMLDivElement>(null);
    const mergedRef = useMergedRef(localRef, ref);

    React.useEffect(() => {
      registerListbox(localRef.current);
      return () => registerListbox(null);
    }, [registerListbox]);

    return (
      <div
        ref={mergedRef}
        id={listboxId}
        role="listbox"
        className={cn('max-h-64 overflow-y-auto overscroll-contain', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

/**
 * Individual selectable `role="option"` row inside {@link ComboboxOptions}.
 */
const ComboboxOption = React.forwardRef<HTMLDivElement, ComboboxOptionProps>(
  (
    {
      className,
      children,
      value,
      disabled = false,
      showCheck = true,
      id,
      onClick,
      onMouseDown,
      onMouseMove,
      ...props
    },
    ref
  ) => {
    const generatedId = useStableId('win-combobox-option');
    const optionId = id ?? generatedId;
    const {
      value: selectedValue,
      selectOption,
      activeOptionId,
      setActiveOptionId,
    } = useComboboxContext();

    const isSelected = selectedValue === value;
    const isActive = activeOptionId === optionId;

    return (
      <div
        ref={ref}
        id={optionId}
        role="option"
        data-combobox-option=""
        data-value={value}
        data-active={isActive ? 'true' : undefined}
        aria-selected={isSelected}
        aria-disabled={disabled || undefined}
        onMouseDown={(event) => {
          onMouseDown?.(event);
          if (!event.defaultPrevented) {
            event.preventDefault();
          }
        }}
        onMouseMove={(event) => {
          onMouseMove?.(event);
          if (!disabled && activeOptionId !== optionId) {
            setActiveOptionId(optionId);
          }
        }}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented && !disabled) {
            selectOption(value);
          }
        }}
        className={cn(
          'flex w-full cursor-default items-center gap-2 rounded-[6px] px-2 py-1.5 text-left text-[13px] font-medium outline-none transition-colors duration-100',
          isActive
            ? 'bg-primary text-primary-foreground'
            : 'text-foreground hover:bg-muted/70',
          disabled && 'pointer-events-none opacity-45',
          className
        )}
        {...props}
      >
        {showCheck ? (
          <span className="flex size-3.5 shrink-0 items-center justify-center">
            {isSelected ? (
              <Check
                className="size-3.5"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            ) : null}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate">{children}</span>
      </div>
    );
  }
);

/**
 * Labeled `role="group"` section inside {@link ComboboxOptions}.
 */
const ComboboxGroup = React.forwardRef<HTMLDivElement, ComboboxGroupProps>(
  ({ className, label, children, ...props }, ref) => {
    const labelId = useStableId('win-combobox-group');

    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={label ? labelId : undefined}
        className={cn('py-0.5', className)}
        {...props}
      >
        {label ? (
          <div
            id={labelId}
            className="px-2.5 py-1 text-[11px] font-semibold tracking-[0.01em] text-muted-foreground"
          >
            {label}
          </div>
        ) : null}
        {children}
      </div>
    );
  }
);

/**
 * Empty state message rendered inside {@link ComboboxOptions} when no results match.
 */
const ComboboxEmpty = React.forwardRef<HTMLDivElement, ComboboxEmptyProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      className={cn(
        'px-3 py-5 text-center text-[13px] text-muted-foreground',
        className
      )}
      {...props}
    />
  )
);

/**
 * Search input rendered inside {@link ComboboxDropdown} with full keyboard list control.
 */
const ComboboxSearch = React.forwardRef<HTMLInputElement, ComboboxSearchProps>(
  (
    {
      className,
      placeholder = 'Search...',
      value,
      onChange,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const {
      open,
      searchValue,
      setSearchValue,
      listboxId,
      activeOptionId,
      registerSearch,
      moveActive,
      submitActive,
      closeAndRestoreFocus,
    } = useComboboxContext();
    const localRef = React.useRef<HTMLInputElement>(null);
    const mergedRef = useMergedRef(localRef, ref);

    React.useEffect(() => {
      registerSearch(localRef.current);
      return () => registerSearch(null);
    }, [registerSearch]);

    const currentValue = value !== undefined ? value : searchValue;

    return (
      <div className="mb-1 flex items-center gap-2 border-b border-border/70 px-2 pb-1.5 pt-1">
        <Search
          className="text-muted-foreground size-3.5 shrink-0"
          aria-hidden="true"
        />
        <input
          ref={mergedRef}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listboxId : undefined}
          aria-activedescendant={open ? activeOptionId : undefined}
          value={currentValue}
          placeholder={placeholder}
          onChange={(event) => {
            onChange?.(event);
            setSearchValue(event.target.value);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented) return;
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              moveActive(1);
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              moveActive(-1);
            } else if (event.key === 'Home') {
              event.preventDefault();
              moveActive('home');
            } else if (event.key === 'End') {
              event.preventDefault();
              moveActive('end');
            } else if (event.key === 'Enter') {
              if (submitActive()) {
                event.preventDefault();
              }
            } else if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              closeAndRestoreFocus();
            }
          }}
          className={cn(
            'win-ui-inline-input h-7 w-full min-w-0 bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground',
            className
          )}
          {...props}
        />
      </div>
    );
  }
);

ComboboxBase.displayName = 'Combobox';
ComboboxTarget.displayName = 'ComboboxTarget';
ComboboxInput.displayName = 'ComboboxInput';
ComboboxDropdown.displayName = 'ComboboxDropdown';
ComboboxOptions.displayName = 'ComboboxOptions';
ComboboxOption.displayName = 'ComboboxOption';
ComboboxGroup.displayName = 'ComboboxGroup';
ComboboxEmpty.displayName = 'ComboboxEmpty';
ComboboxSearch.displayName = 'ComboboxSearch';

const Combobox = Object.assign(ComboboxBase, {
  Target: ComboboxTarget,
  Input: ComboboxInput,
  Dropdown: ComboboxDropdown,
  Options: ComboboxOptions,
  Option: ComboboxOption,
  Group: ComboboxGroup,
  Empty: ComboboxEmpty,
  Search: ComboboxSearch,
});

export {
  Combobox,
  ComboboxInput,
  ComboboxTarget,
  ComboboxDropdown,
  ComboboxOptions,
  ComboboxOption,
  ComboboxGroup,
  ComboboxEmpty,
  ComboboxSearch,
};
export type {
  ComboboxProps,
  ComboboxInputProps,
  ComboboxTargetProps,
  ComboboxDropdownProps,
  ComboboxOptionsProps,
  ComboboxOptionProps,
  ComboboxGroupProps,
  ComboboxEmptyProps,
  ComboboxSearchProps,
};
