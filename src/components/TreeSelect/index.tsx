import { forwardRef, useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Label } from '@/components/Label';

interface TreeSelectNode {
  value: string;
  label: string;
  disabled?: boolean;
  children?: TreeSelectNode[];
}

interface TreeSelectProps {
  /** Hierarchical tree nodes. */
  data: TreeSelectNode[];
  /** Controlled selected value. */
  value?: string | null;
  /** Uncontrolled initial selected value. */
  defaultValue?: string | null;
  /** Change callback emitting selected node value. */
  onChange?: (value: string) => void;
  /** Placeholder when empty. @default 'Select item…' */
  placeholder?: string;
  /** Field label. */
  label?: ReactNode;
  /** Validation error message. */
  error?: ReactNode;
  /** Disabled flag. @default false */
  disabled?: boolean;
  className?: string;
}

function findNodeLabel(
  nodes: TreeSelectNode[],
  val: string | null
): string | null {
  if (!val) return null;
  for (const node of nodes) {
    if (node.value === val) return node.label;
    if (node.children) {
      const found = findNodeLabel(node.children, val);
      if (found) return found;
    }
  }
  return null;
}

/**
 * Expandable TreeSelect dropdown for choosing a node from nested hierarchies.
 */
const TreeSelect = forwardRef<HTMLDivElement, TreeSelectProps>(
  (
    {
      data,
      value: valueProp,
      defaultValue = null,
      onChange,
      placeholder = 'Select item…',
      label,
      error,
      disabled = false,
      className,
    },
    ref
  ) => {
    const id = useStableId('win-tree-select');
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState<string | null>(defaultValue);
    const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement | null>(null);

    const current = isControlled ? valueProp : internalVal;
    const selectedLabel = findNodeLabel(data, current);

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

    const toggleExpand = (val: string) => {
      setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(val)) next.delete(val);
        else next.add(val);
        return next;
      });
    };

    const renderNodes = (nodes: TreeSelectNode[], depth = 0): ReactNode =>
      nodes.map((node) => {
        const hasChildren = Boolean(node.children?.length);
        const isExpanded = expanded.has(node.value);
        const isSelected = current === node.value;

        return (
          <li
            key={node.value}
            role="treeitem"
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-selected={isSelected}
          >
            <div
              style={{ paddingLeft: `${depth * 14 + 6}px` }}
              className={cn(
                'flex items-center gap-1 rounded-[6px] pr-2 text-[13px] transition-colors',
                isSelected
                  ? 'bg-primary-soft text-primary-soft-foreground font-medium'
                  : 'text-popover-foreground hover:bg-muted',
                node.disabled && 'opacity-45'
              )}
            >
              {hasChildren ? (
                <button
                  type="button"
                  aria-label={
                    isExpanded
                      ? `Collapse ${node.label}`
                      : `Expand ${node.label}`
                  }
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(node.value);
                  }}
                  className="text-muted-foreground hover:text-foreground inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded"
                >
                  {isExpanded ? (
                    <ChevronDown className="size-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  )}
                </button>
              ) : (
                <span className="size-5 shrink-0" aria-hidden="true" />
              )}
              <button
                type="button"
                disabled={node.disabled}
                onClick={() => {
                  if (!isControlled) setInternalVal(node.value);
                  onChange?.(node.value);
                  setOpen(false);
                }}
                className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 py-1.5 text-left"
              >
                <span className="truncate">{node.label}</span>
                {isSelected ? (
                  <Check className="size-3.5 shrink-0" aria-hidden="true" />
                ) : null}
              </button>
            </div>
            {hasChildren && isExpanded ? (
              <ul role="group">{renderNodes(node.children!, depth + 1)}</ul>
            ) : null}
          </li>
        );
      });

    return (
      <div
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn(
          'win-ui relative w-full min-w-0 space-y-1.5',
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
          aria-haspopup="tree"
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            'border-input bg-card text-foreground shadow-win-xs flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] border px-3 text-left text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-45',
            error && 'border-danger'
          )}
        >
          <span
            className={cn(
              'min-w-0 flex-1 truncate',
              !selectedLabel && 'text-muted-foreground'
            )}
          >
            {selectedLabel ?? placeholder}
          </span>
          <ChevronDown
            className="text-muted-foreground size-3.5 shrink-0"
            aria-hidden="true"
          />
        </button>

        {open ? (
          <ul
            role="tree"
            className="win-popover-enter border-border/90 bg-popover/95 text-popover-foreground shadow-win-lg absolute top-[calc(100%+4px)] left-0 z-50 max-h-60 w-full overflow-y-auto rounded-[10px] border p-1 backdrop-blur-xl"
          >
            {renderNodes(data)}
          </ul>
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

TreeSelect.displayName = 'TreeSelect';

export { TreeSelect };
export type { TreeSelectProps, TreeSelectNode };
