import { forwardRef, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Label } from '@/components/Label';

interface CascaderOption {
  value: string;
  label: string;
  disabled?: boolean;
  children?: CascaderOption[];
}

interface CascaderProps {
  /** Hierarchical option tree. */
  options: CascaderOption[];
  /** Controlled selected path of values. */
  value?: string[];
  /** Uncontrolled default path. */
  defaultValue?: string[];
  /** Change callback emitting selected path values and corresponding nodes. */
  onChange?: (path: string[], nodes: CascaderOption[]) => void;
  /** Separator shown in trigger text. @default ' / ' */
  separator?: string;
  /** Trigger placeholder. @default 'Select…' */
  placeholder?: string;
  /** Optional label. */
  label?: ReactNode;
  /** Optional error text. */
  error?: ReactNode;
  /** Disabled flag. @default false */
  disabled?: boolean;
  className?: string;
}

function findPathNodes(
  options: CascaderOption[],
  path: string[]
): CascaderOption[] {
  const result: CascaderOption[] = [];
  let level = options;
  for (const val of path) {
    const match = level.find((o) => o.value === val);
    if (!match) break;
    result.push(match);
    level = match.children ?? [];
  }
  return result;
}

/**
 * Multi-column hierarchical Cascader dropdown for nested category selection.
 */
const Cascader = forwardRef<HTMLDivElement, CascaderProps>(
  (
    {
      options,
      value: valueProp,
      defaultValue = [],
      onChange,
      separator = ' / ',
      placeholder = 'Select…',
      label,
      error,
      disabled = false,
      className,
    },
    ref
  ) => {
    const id = useStableId('win-cascader');
    const isControlled = valueProp !== undefined;
    const [internalPath, setInternalPath] = useState<string[]>(defaultValue);
    const [activePath, setActivePath] = useState<string[]>(defaultValue);
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement | null>(null);

    const selectedPath = isControlled ? valueProp : internalPath;
    const selectedNodes = findPathNodes(options, selectedPath);
    const displayText = selectedNodes.map((n) => n.label).join(separator);

    useEffect(() => {
      if (!open) return;
      const onPointer = (e: MouseEvent | TouchEvent) => {
        if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false);
      };
      document.addEventListener('mousedown', onPointer);
      document.addEventListener('touchstart', onPointer);
      document.addEventListener('keydown', onKey);
      return () => {
        document.removeEventListener('mousedown', onPointer);
        document.removeEventListener('touchstart', onPointer);
        document.removeEventListener('keydown', onKey);
      };
    }, [open]);

    const columns: CascaderOption[][] = [options];
    let cursor = options;
    for (const val of activePath) {
      const node = cursor.find((n) => n.value === val);
      if (node?.children && node.children.length > 0) {
        columns.push(node.children);
        cursor = node.children;
      } else {
        break;
      }
    }

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn(
          'win-ui',
          'relative w-full min-w-0 space-y-1.5',
          className
        )}
      >
        {label ? (
          <Label htmlFor={id} disabled={disabled}>
            {label}
          </Label>
        ) : null}
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => {
            if (!open) setActivePath(selectedPath);
            setOpen((prev) => !prev);
          }}
          className={cn(
            'border-input bg-card text-foreground shadow-win-xs flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] border px-3 text-left text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-45',
            error && 'border-danger'
          )}
        >
          <span
            className={cn(
              'min-w-0 flex-1 truncate',
              !displayText && 'text-muted-foreground'
            )}
          >
            {displayText || placeholder}
          </span>
          <ChevronDown
            className="text-muted-foreground size-3.5 shrink-0"
            aria-hidden="true"
          />
        </button>

        {open ? (
          <div className="win-popover-enter border-border/90 bg-popover/95 text-popover-foreground shadow-win-lg absolute top-[calc(100%+4px)] left-0 z-50 flex max-w-[calc(100vw-2rem)] overflow-x-auto rounded-[10px] border backdrop-blur-xl">
            {columns.map((col, levelIdx) => (
              <ul
                key={levelIdx}
                className="border-border/65 max-h-56 min-w-[10rem] overflow-y-auto border-r p-1 last:border-r-0"
              >
                {col.map((node) => {
                  const isActive = activePath[levelIdx] === node.value;
                  const hasChildren = Boolean(node.children?.length);
                  return (
                    <li key={node.value}>
                      <button
                        type="button"
                        disabled={node.disabled}
                        onClick={() => {
                          const nextPath = [
                            ...activePath.slice(0, levelIdx),
                            node.value,
                          ];
                          setActivePath(nextPath);
                          if (!hasChildren) {
                            const nodes = findPathNodes(options, nextPath);
                            if (!isControlled) setInternalPath(nextPath);
                            onChange?.(nextPath, nodes);
                            setOpen(false);
                          }
                        }}
                        className={cn(
                          'flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-[13px] transition-colors disabled:opacity-45',
                          isActive
                            ? 'bg-primary-soft text-primary-soft-foreground font-medium'
                            : 'text-popover-foreground hover:bg-muted'
                        )}
                      >
                        <span className="truncate">{node.label}</span>
                        {hasChildren ? (
                          <ChevronRight
                            className="size-3.5 shrink-0 opacity-65"
                            aria-hidden="true"
                          />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        ) : null}

        {error ? (
          <p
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

Cascader.displayName = 'Cascader';

export { Cascader };
export type { CascaderProps, CascaderOption };
