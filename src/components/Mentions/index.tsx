import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { useMergedRef } from '@/hooks/useMergedRef';
import { Label } from '@/components/Label';

interface MentionsProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'value' | 'defaultValue' | 'onChange' | 'prefix'
> {
  /** Mentionable handles or tokens (without prefix). */
  data: string[];
  /** Trigger prefix character(s). @default '@' */
  prefix?: string | string[];
  /** Controlled text value. */
  value?: string;
  /** Uncontrolled initial text. */
  defaultValue?: string;
  /** Change callback emitting text value. */
  onChange?: (value: string) => void;
  /** Field label. */
  label?: ReactNode;
  /** Helper description. */
  description?: ReactNode;
  /** Error text. */
  error?: ReactNode;
  /** Extra classes for wrapper. */
  fieldClassName?: string;
}

/**
 * Textarea with `@` / `#` trigger-activated suggestion dropdown and keyboard insertion.
 */
const Mentions = forwardRef<HTMLTextAreaElement, MentionsProps>(
  (
    {
      id,
      className,
      fieldClassName,
      data,
      prefix = '@',
      value: valueProp,
      defaultValue = '',
      onChange,
      label,
      description,
      error,
      required,
      disabled,
      rows = 3,
      placeholder = 'Type @ to mention someone…',
      'aria-describedby': ariaDescribedByProp,
      onFocus: onFocusProp,
      onBlur: onBlurProp,
      onClick: onClickProp,
      onKeyUp: onKeyUpProp,
      onKeyDown: onKeyDownProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-mentions');
    const inputId = id ?? autoId;
    const listId = `${inputId}-listbox`;
    const descId = description ? `${inputId}-desc` : undefined;
    const errId = error ? `${inputId}-err` : undefined;
    const describedBy =
      [ariaDescribedByProp, descId, errId].filter(Boolean).join(' ') ||
      undefined;
    const localRef = useRef<HTMLTextAreaElement | null>(null);
    const blurTimerRef = useRef<number | null>(null);
    const mergedRef = useMergedRef(localRef, ref);
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const [match, setMatch] = useState<{
      start: number;
      end: number;
      query: string;
      prefix: string;
    } | null>(null);
    const [activeIdx, setActiveIdx] = useState(0);

    useEffect(() => {
      return () => {
        if (blurTimerRef.current !== null) {
          window.clearTimeout(blurTimerRef.current);
        }
      };
    }, []);

    const clearBlurTimer = () => {
      if (blurTimerRef.current !== null) {
        window.clearTimeout(blurTimerRef.current);
        blurTimerRef.current = null;
      }
    };

    const current = isControlled ? valueProp : internalVal;
    const prefixes = Array.isArray(prefix) ? prefix : [prefix];

    const detectTrigger = (text: string, caret: number) => {
      const before = text.slice(0, caret);
      let best: {
        start: number;
        end: number;
        query: string;
        prefix: string;
      } | null = null;
      for (const p of prefixes) {
        const idx = before.lastIndexOf(p);
        if (idx === -1) continue;
        const charBefore = idx === 0 ? ' ' : before[idx - 1];
        const query = before.slice(idx + p.length);
        if (/\s/.test(charBefore) && !/\s/.test(query)) {
          if (!best || idx > best.start) {
            best = { start: idx, end: caret, query, prefix: p };
          }
        }
      }
      setMatch((prev) => {
        if (
          !prev ||
          !best ||
          prev.start !== best.start ||
          prev.prefix !== best.prefix ||
          prev.query !== best.query
        ) {
          setActiveIdx(0);
        }
        return best;
      });
    };

    const filtered = match
      ? data.filter((item) =>
          item.toLowerCase().includes(match.query.toLowerCase())
        )
      : [];
    const safeActiveIdx =
      filtered.length > 0 ? Math.min(activeIdx, filtered.length - 1) : 0;

    const insertMention = (handle: string) => {
      if (!match) return;
      clearBlurTimer();
      const inserted = `${match.prefix}${handle} `;
      const next =
        current.slice(0, match.start) + inserted + current.slice(match.end);
      if (!isControlled) setInternalVal(next);
      onChange?.(next);
      setMatch(null);
      const nextCaret = match.start + inserted.length;
      window.requestAnimationFrame(() => {
        localRef.current?.focus();
        localRef.current?.setSelectionRange(nextCaret, nextCaret);
      });
    };

    return (
      <div
        className={cn(
          'win-ui',
          'relative w-full min-w-0 space-y-1.5',
          fieldClassName
        )}
      >
        {label ? (
          <Label htmlFor={inputId} required={required} disabled={disabled}>
            {label}
          </Label>
        ) : null}
        {description ? (
          <p id={descId} className="text-muted-foreground text-xs leading-snug">
            {description}
          </p>
        ) : null}
        <textarea
          ref={mergedRef}
          id={inputId}
          rows={rows}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={Boolean(match && filtered.length > 0)}
          aria-controls={match && filtered.length > 0 ? listId : undefined}
          aria-activedescendant={
            match && filtered.length > 0
              ? `${listId}-option-${safeActiveIdx}`
              : undefined
          }
          aria-describedby={describedBy}
          required={required}
          disabled={disabled}
          placeholder={placeholder}
          value={current}
          aria-invalid={Boolean(error) || undefined}
          onChange={(e) => {
            const next = e.target.value;
            if (!isControlled) setInternalVal(next);
            onChange?.(next);
            detectTrigger(next, e.target.selectionStart ?? next.length);
          }}
          onFocus={(e) => {
            clearBlurTimer();
            detectTrigger(
              e.currentTarget.value,
              e.currentTarget.selectionStart ?? e.currentTarget.value.length
            );
            onFocusProp?.(e);
          }}
          onClick={(e) => {
            detectTrigger(
              e.currentTarget.value,
              e.currentTarget.selectionStart ?? e.currentTarget.value.length
            );
            onClickProp?.(e);
          }}
          onKeyUp={(e) => {
            if (
              e.key !== 'ArrowDown' &&
              e.key !== 'ArrowUp' &&
              e.key !== 'Enter' &&
              e.key !== 'Tab' &&
              e.key !== 'Escape'
            ) {
              detectTrigger(
                e.currentTarget.value,
                e.currentTarget.selectionStart ?? e.currentTarget.value.length
              );
            }
            onKeyUpProp?.(e);
          }}
          onBlur={(e) => {
            clearBlurTimer();
            blurTimerRef.current = window.setTimeout(() => {
              blurTimerRef.current = null;
              setMatch(null);
            }, 120);
            onBlurProp?.(e);
          }}
          onKeyDown={(e) => {
            onKeyDownProp?.(e);
            if (e.defaultPrevented || !match || filtered.length === 0) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIdx((i) => (i + 1) % filtered.length);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIdx((i) => (i - 1 + filtered.length) % filtered.length);
            } else if (e.key === 'Enter' || e.key === 'Tab') {
              e.preventDefault();
              insertMention(filtered[safeActiveIdx]);
            } else if (e.key === 'Escape') {
              setMatch(null);
            }
          }}
          className={cn(
            'border-input bg-card text-foreground placeholder:text-muted-foreground shadow-win-xs w-full resize-y rounded-win-md border px-3 py-2 text-[13px] leading-relaxed transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-[3px] disabled:opacity-45',
            error
              ? 'border-danger focus-visible:border-danger focus-visible:ring-danger/25'
              : 'focus-visible:border-primary focus-visible:ring-ring/25',
            className
          )}
          {...rest}
        />
        {match && filtered.length > 0 ? (
          <ul
            id={listId}
            role="listbox"
            className="win-popover-enter border-border/90 bg-popover/95 text-popover-foreground shadow-win-lg absolute top-[calc(100%+4px)] left-0 z-50 max-h-48 w-56 overflow-y-auto rounded-win-md border p-1 backdrop-blur-xl"
          >
            {filtered.map((item, idx) => (
              <li
                key={item}
                id={`${listId}-option-${idx}`}
                role="option"
                aria-selected={idx === safeActiveIdx}
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertMention(item);
                }}
                onMouseEnter={() => setActiveIdx(idx)}
                className={cn(
                  'cursor-pointer rounded-win-sm px-2.5 py-1.5 text-[13px] transition-colors',
                  idx === safeActiveIdx
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted'
                )}
              >
                {match.prefix}
                {item}
              </li>
            ))}
          </ul>
        ) : null}
        {error ? (
          <p
            id={errId}
            role="alert"
            className="text-danger text-xs font-medium leading-snug"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

Mentions.displayName = 'Mentions';

export { Mentions };
export type { MentionsProps };
