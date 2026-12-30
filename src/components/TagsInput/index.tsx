import * as React from 'react';
import { X } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { useMergedRef } from '@/hooks/useMergedRef';
import { Pill, PillGroup, type PillSize } from '@/internal/Pill';
import {
  PillsInput,
  PillsInputField,
  type PillsInputSize,
  type PillsInputVariant,
} from '@/internal/PillsInput';

/**
 * Structured suggestion item accepted by {@link TagsInput}.
 */
interface TagsInputSuggestion {
  /** Tag value committed when selected. */
  value: string;
  /** Optional display label shown inside the suggestion menu. */
  label?: string;
  /** Disables selecting this suggestion when `true`. */
  disabled?: boolean;
}

/**
 * Props for the {@link TagsInput} component.
 */
interface TagsInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'size'
> {
  /** Controlled array of tag strings. */
  value?: string[];
  /** Initial tag strings for uncontrolled usage. */
  defaultValue?: string[];
  /** Called whenever tags are added, removed, or cleared. */
  onChange?: (tags: string[]) => void;
  /** Controlled text input value. */
  searchValue?: string;
  /** Initial text input value for uncontrolled usage. */
  defaultSearchValue?: string;
  /** Called when the text input changes. */
  onSearchChange?: (search: string) => void;
  /** Optional autocomplete suggestions shown in a floating menu while focused. */
  suggestions?: (string | TagsInputSuggestion)[];
  /** Maximum number of tags allowed. */
  maxTags?: number;
  /**
   * Allows entering duplicate tag values when `true`.
   * @default false
   */
  allowDuplicates?: boolean;
  /**
   * Characters that commit the current input text as a tag and split pasted text.
   * @default [',']
   */
  splitChars?: string[];
  /**
   * Commits any pending text as a tag when the input loses focus.
   * @default false
   */
  acceptValueOnBlur?: boolean;
  /**
   * Shows a button to clear all entered tags when non-empty.
   * @default false
   */
  clearable?: boolean;
  /** Maximum number of suggestions displayed at once. */
  limit?: number;
  /** Visual surface variant inherited by {@link PillsInput}. @default 'default' */
  variant?: PillsInputVariant;
  /** Size preset inherited by {@link PillsInput} and {@link Pill}. @default 'md' */
  size?: PillsInputSize;
  /** Marks the control invalid with danger styling. @default false */
  invalid?: boolean;
  /** Optional leading icon or adornment. */
  leftElement?: React.ReactNode;
  /** Optional trailing adornment rendered before the clear button. */
  rightElement?: React.ReactNode;
  /** Called when an individual tag is removed via its button or Backspace. */
  onRemove?: (tag: string) => void;
  /** Called when the user clears all tags via the clear button. */
  onClear?: () => void;
  /** Called when a user tries to add a duplicate tag while `allowDuplicates` is `false`. */
  onDuplicate?: (tag: string) => void;
  /** Called when a suggestion is selected from the dropdown. */
  onOptionSubmit?: (value: string) => void;
  /** Extra classes applied to the outer wrapper. */
  wrapperClassName?: string;
}

const pillSizeMap: Record<PillsInputSize, PillSize> = {
  sm: 'xs',
  md: 'sm',
  lg: 'md',
};

function normalizeSuggestions(
  suggestions?: (string | TagsInputSuggestion)[]
): TagsInputSuggestion[] {
  if (!suggestions) return [];
  return suggestions.map((item) =>
    typeof item === 'string' ? { value: item, label: item } : item
  );
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Free-form token/tag input built on {@link PillsInput} and {@link Pill}.
 * Commits tags on `Enter` or `splitChars` (comma by default), supports Backspace removal,
 * paste splitting, duplicate prevention, `maxTags`, and optional floating suggestions.
 *
 * @example
 * ```tsx
 * <TagsInput
 *   placeholder="Add tag..."
 *   suggestions={['React', 'TypeScript', 'Windows Fluent 2']}
 *   clearable
 * />
 * ```
 */
const TagsInput = React.forwardRef<HTMLInputElement, TagsInputProps>(
  (
    {
      value,
      defaultValue = [],
      onChange,
      searchValue,
      defaultSearchValue = '',
      onSearchChange,
      suggestions,
      maxTags,
      allowDuplicates = false,
      splitChars = [','],
      acceptValueOnBlur = false,
      clearable = false,
      limit,
      variant = 'default',
      size = 'md',
      invalid = false,
      disabled = false,
      readOnly = false,
      leftElement,
      rightElement,
      onRemove,
      onClear,
      onDuplicate,
      onOptionSubmit,
      onKeyDown,
      onPaste,
      onFocus,
      onBlur,
      name,
      className,
      wrapperClassName,
      placeholder,
      id,
      ...rest
    },
    ref
  ) => {
    const baseId = useStableId('win-tags-input');
    const inputId = id ?? baseId;
    const listboxId = `${baseId}-listbox`;

    const rootRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const mergedInputRef = useMergedRef(inputRef, ref);

    const [internalTags, setInternalTags] =
      React.useState<string[]>(defaultValue);
    const [internalSearch, setInternalSearch] =
      React.useState(defaultSearchValue);
    const [dropdownOpen, setDropdownOpen] = React.useState(false);
    const [activeIndex, setActiveIndex] = React.useState(-1);
    const [openUpward, setOpenUpward] = React.useState(false);

    const isTagsControlled = value !== undefined;
    const tags = isTagsControlled ? value : internalTags;

    const isSearchControlled = searchValue !== undefined;
    const query = isSearchControlled ? searchValue : internalSearch;

    const atLimit = maxTags !== undefined && tags.length >= maxTags;

    const setTags = React.useCallback(
      (next: string[]) => {
        if (!isTagsControlled) {
          setInternalTags(next);
        }
        onChange?.(next);
      },
      [isTagsControlled, onChange]
    );

    const setQuery = React.useCallback(
      (next: string) => {
        if (!isSearchControlled) {
          setInternalSearch(next);
        }
        onSearchChange?.(next);
      },
      [isSearchControlled, onSearchChange]
    );

    const normalizedSuggestions = React.useMemo(
      () => normalizeSuggestions(suggestions),
      [suggestions]
    );

    const filteredSuggestions = React.useMemo(() => {
      if (normalizedSuggestions.length === 0) return [];
      const needle = query.trim().toLowerCase();
      const matched = normalizedSuggestions.filter((item) => {
        if (!allowDuplicates && tags.includes(item.value)) return false;
        if (!needle) return true;
        const label = (item.label ?? item.value).toLowerCase();
        return (
          label.includes(needle) || item.value.toLowerCase().includes(needle)
        );
      });
      return limit !== undefined ? matched.slice(0, limit) : matched;
    }, [normalizedSuggestions, query, allowDuplicates, tags, limit]);

    const showDropdown =
      dropdownOpen &&
      !disabled &&
      !readOnly &&
      !atLimit &&
      filteredSuggestions.length > 0;

    const clampedActiveIndex =
      activeIndex >= 0 && activeIndex < filteredSuggestions.length
        ? activeIndex
        : -1;

    const activeOptionId =
      showDropdown && clampedActiveIndex >= 0
        ? `${listboxId}-option-${clampedActiveIndex}`
        : undefined;

    React.useEffect(() => {
      if (!showDropdown || typeof window === 'undefined') return;
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenUpward(spaceBelow < 220 && spaceAbove > spaceBelow);
    }, [showDropdown]);

    React.useEffect(() => {
      if (!dropdownOpen) return;
      const handlePointerDown = (event: PointerEvent) => {
        if (!rootRef.current?.contains(event.target as Node)) {
          setDropdownOpen(false);
          setActiveIndex(-1);
        }
      };
      document.addEventListener('pointerdown', handlePointerDown);
      return () =>
        document.removeEventListener('pointerdown', handlePointerDown);
    }, [dropdownOpen]);

    const addTags = React.useCallback(
      (rawValues: string[]) => {
        if (disabled || readOnly) return false;
        const next = [...tags];
        let changed = false;

        for (const raw of rawValues) {
          const trimmed = raw.trim();
          if (!trimmed) continue;
          if (maxTags !== undefined && next.length >= maxTags) break;
          if (!allowDuplicates && next.includes(trimmed)) {
            onDuplicate?.(trimmed);
            continue;
          }
          next.push(trimmed);
          changed = true;
        }

        if (changed) {
          setTags(next);
        }
        return changed;
      },
      [tags, disabled, readOnly, maxTags, allowDuplicates, onDuplicate, setTags]
    );

    const removeTagAt = React.useCallback(
      (index: number) => {
        if (disabled || readOnly) return;
        const removed = tags[index];
        if (removed === undefined) return;
        const next = tags.filter((_, i) => i !== index);
        setTags(next);
        onRemove?.(removed);
      },
      [disabled, readOnly, tags, setTags, onRemove]
    );

    const splitPattern = React.useMemo(() => {
      if (splitChars.length === 0) return null;
      return new RegExp(`[${splitChars.map(escapeRegExp).join('')}]`);
    }, [splitChars]);

    const findNextEnabled = (start: number, step: 1 | -1) => {
      const len = filteredSuggestions.length;
      if (len === 0) return -1;
      for (let i = 0; i < len; i += 1) {
        const idx =
          start < 0
            ? step === 1
              ? i
              : len - 1 - i
            : (start + step * (i + 1) + len) % len;
        if (!filteredSuggestions[idx]?.disabled) return idx;
      }
      return -1;
    };

    const handleSelectSuggestion = (item: TagsInputSuggestion) => {
      if (item.disabled || disabled || readOnly) return;
      addTags([item.value]);
      onOptionSubmit?.(item.value);
      setQuery('');
      setActiveIndex(-1);
      inputRef.current?.focus();
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextVal = event.target.value;
      if (splitPattern && splitPattern.test(nextVal)) {
        const parts = nextVal.split(splitPattern);
        const tail = parts.pop() ?? '';
        addTags(parts);
        setQuery(tail);
      } else {
        setQuery(nextVal);
      }
      setActiveIndex(-1);
      if (normalizedSuggestions.length > 0) {
        setDropdownOpen(true);
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled || readOnly) return;

      if (showDropdown && event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => findNextEnabled(prev, 1));
        return;
      }
      if (showDropdown && event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) => findNextEnabled(prev, -1));
        return;
      }
      if (showDropdown && event.key === 'Home') {
        event.preventDefault();
        setActiveIndex(findNextEnabled(-1, 1));
        return;
      }
      if (showDropdown && event.key === 'End') {
        event.preventDefault();
        setActiveIndex(findNextEnabled(-1, -1));
        return;
      }
      if (showDropdown && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setDropdownOpen(false);
        setActiveIndex(-1);
        return;
      }

      if (event.key === 'Enter') {
        if (showDropdown && clampedActiveIndex >= 0) {
          event.preventDefault();
          const item = filteredSuggestions[clampedActiveIndex];
          if (item) handleSelectSuggestion(item);
          return;
        }
        if (query.trim().length > 0) {
          event.preventDefault();
          addTags([query]);
          setQuery('');
          setActiveIndex(-1);
        }
        return;
      }

      if (
        splitChars.includes(event.key) &&
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey
      ) {
        if (query.trim().length > 0) {
          event.preventDefault();
          addTags([query]);
          setQuery('');
          setActiveIndex(-1);
        }
        return;
      }

      if (event.key === 'Backspace' && query.length === 0 && tags.length > 0) {
        removeTagAt(tags.length - 1);
      }
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
      onPaste?.(event);
      if (event.defaultPrevented || disabled || readOnly || !splitPattern) {
        return;
      }
      const pasted = event.clipboardData.getData('text');
      if (splitPattern.test(pasted)) {
        event.preventDefault();
        const combined = query ? `${query}${pasted}` : pasted;
        addTags(combined.split(splitPattern));
        setQuery('');
        setActiveIndex(-1);
      }
    };

    const handleClear = () => {
      setTags([]);
      setQuery('');
      setActiveIndex(-1);
      onClear?.();
      inputRef.current?.focus();
    };

    const showClearButton =
      clearable && !disabled && !readOnly && tags.length > 0;

    return (
      <div
        ref={rootRef}
        className={cn('win-ui relative w-full min-w-0', wrapperClassName)}
      >
        <PillsInput
          variant={variant}
          size={size}
          invalid={invalid}
          disabled={disabled}
          leftElement={leftElement}
          rightElement={
            rightElement || showClearButton ? (
              <>
                {showClearButton ? (
                  <button
                    type="button"
                    aria-label="Clear tags"
                    onClick={handleClear}
                    className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-5 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                ) : null}
                {rightElement}
              </>
            ) : undefined
          }
        >
          <PillGroup
            size={pillSizeMap[size]}
            disabled={disabled}
            className="w-full"
          >
            {tags.map((tag, idx) => (
              <Pill
                key={`${tag}-${idx}`}
                withRemoveButton={!readOnly}
                disabled={disabled}
                removeButtonLabel={`Remove ${tag}`}
                removeButtonProps={{ tabIndex: -1 }}
                onRemove={() => removeTagAt(idx)}
              >
                {tag}
              </Pill>
            ))}
            <PillsInputField
              ref={mergedInputRef}
              id={inputId}
              role={normalizedSuggestions.length > 0 ? 'combobox' : undefined}
              aria-autocomplete={
                normalizedSuggestions.length > 0 ? 'list' : undefined
              }
              aria-expanded={
                normalizedSuggestions.length > 0 ? showDropdown : undefined
              }
              aria-controls={showDropdown ? listboxId : undefined}
              aria-activedescendant={activeOptionId}
              value={query}
              disabled={disabled}
              readOnly={readOnly || atLimit}
              placeholder={tags.length === 0 ? placeholder : undefined}
              className={className}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              onFocus={(event) => {
                onFocus?.(event);
                if (
                  !event.defaultPrevented &&
                  normalizedSuggestions.length > 0
                ) {
                  setDropdownOpen(true);
                }
              }}
              onBlur={(event) => {
                onBlur?.(event);
                if (
                  acceptValueOnBlur &&
                  !disabled &&
                  !readOnly &&
                  query.trim().length > 0
                ) {
                  addTags([query]);
                  setQuery('');
                }
              }}
              {...rest}
            />
          </PillGroup>
        </PillsInput>

        {name
          ? tags.map((tag, idx) => (
              <input
                key={`hidden-${tag}-${idx}`}
                type="hidden"
                name={name}
                value={tag}
              />
            ))
          : null}

        {showDropdown ? (
          <div
            id={listboxId}
            role="listbox"
            className={cn(
              'win-popover-enter absolute left-0 z-50 max-h-60 w-full overflow-y-auto overscroll-contain rounded-win-md border border-border/80 bg-popover/95 p-1 text-popover-foreground shadow-win-popover backdrop-blur-xl',
              openUpward ? 'bottom-[calc(100%+6px)]' : 'top-[calc(100%+6px)]'
            )}
          >
            {filteredSuggestions.map((item, idx) => {
              const isActive = idx === clampedActiveIndex;
              return (
                <div
                  key={item.value}
                  id={`${listboxId}-option-${idx}`}
                  role="option"
                  aria-selected={isActive}
                  aria-disabled={item.disabled || undefined}
                  data-active={isActive ? 'true' : undefined}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => {
                    if (!item.disabled && activeIndex !== idx) {
                      setActiveIndex(idx);
                    }
                  }}
                  onClick={() => handleSelectSuggestion(item)}
                  className={cn(
                    'flex w-full cursor-default items-center rounded-win-sm px-2.5 py-1.5 text-left text-[13px] font-medium transition-colors duration-100',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground',
                    item.disabled && 'pointer-events-none opacity-45'
                  )}
                >
                  <span className="truncate">{item.label ?? item.value}</span>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    );
  }
);

TagsInput.displayName = 'TagsInput';

export { TagsInput };
export type { TagsInputProps, TagsInputSuggestion };
