import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { ChevronRight, FileText, Folder, FolderOpen } from "@/internal/icons";
import { cn } from '@/utils';

type TreeSize = 'sm' | 'md' | 'lg';

/**
 * Recursive node descriptor for {@link Tree}.
 */
interface TreeNodeData {
  /** Unique node identifier across the tree. */
  value: string;
  /** Visible node label. */
  label: ReactNode;
  /** Optional nested child nodes. */
  children?: TreeNodeData[];
  /** Disables selection, expansion, and checking for this node. @default false */
  disabled?: boolean;
  /** Optional custom icon replacing the default folder/file icon. */
  icon?: ReactNode;
}

/**
 * Props for the {@link Tree} hierarchical tree view.
 */
interface TreeProps extends Omit<HTMLAttributes<HTMLUListElement>, 'onSelect'> {
  /** Hierarchical array of tree nodes. */
  data: TreeNodeData[];
  /** Controlled expanded branch values. */
  expandedValues?: string[];
  /** Uncontrolled initial expanded branch values. */
  defaultExpandedValues?: string[];
  /** Called with the updated expanded branch values array. */
  onExpandedChange?: (values: string[]) => void;
  /** Controlled selected node value. */
  selectedValue?: string | null;
  /** Uncontrolled initial selected node value. */
  defaultSelectedValue?: string | null;
  /** Called when a node is selected via click or keyboard. */
  onSelect?: (value: string, node: TreeNodeData) => void;
  /**
   * Displays cascading checkboxes with tri-state indeterminate parent status.
   * @default false
   */
  checkable?: boolean;
  /** Controlled checked node values. */
  checkedValues?: string[];
  /** Uncontrolled initial checked node values. */
  defaultCheckedValues?: string[];
  /** Called with the updated checked leaf/node values array. */
  onCheckedChange?: (values: string[]) => void;
  /**
   * Displays Windows Fluent 2-style folder and file icons when a node does not specify `icon`.
   * @default true
   */
  showIcons?: boolean;
  /**
   * Horizontal indentation increment per nesting level in pixels.
   * @default 20
   */
  levelOffset?: number;
  /**
   * Row density preset.
   * @default 'md'
   */
  size?: TreeSize;
}

interface VisibleNodeMeta {
  node: TreeNodeData;
  level: number;
  parentValue: string | null;
  hasChildren: boolean;
}

function getEnabledDescendantLeaves(node: TreeNodeData): string[] {
  if (node.disabled) return [];
  if (!node.children || node.children.length === 0) {
    return [node.value];
  }
  return node.children.flatMap(getEnabledDescendantLeaves);
}

function getNodeCheckState(
  node: TreeNodeData,
  checkedSet: Set<string>
): 'checked' | 'indeterminate' | 'unchecked' {
  if (!node.children || node.children.length === 0) {
    return checkedSet.has(node.value) ? 'checked' : 'unchecked';
  }
  const leaves = getEnabledDescendantLeaves(node);
  if (leaves.length === 0) {
    return checkedSet.has(node.value) ? 'checked' : 'unchecked';
  }
  let checkedCount = 0;
  for (const leaf of leaves) {
    if (checkedSet.has(leaf)) {
      checkedCount += 1;
    }
  }
  if (checkedCount === 0) return 'unchecked';
  if (checkedCount === leaves.length) return 'checked';
  return 'indeterminate';
}

function flattenVisibleNodes(
  nodes: TreeNodeData[],
  expandedSet: Set<string>,
  level = 1,
  parentValue: string | null = null
): VisibleNodeMeta[] {
  const result: VisibleNodeMeta[] = [];
  for (const node of nodes) {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    result.push({ node, level, parentValue, hasChildren });
    if (hasChildren && expandedSet.has(node.value) && node.children) {
      result.push(
        ...flattenVisibleNodes(
          node.children,
          expandedSet,
          level + 1,
          node.value
        )
      );
    }
  }
  return result;
}

const SIZE_CLASSES: Record<TreeSize, string> = {
  sm: 'py-1 pr-2 text-xs',
  md: 'py-1.5 pr-2.5 text-[13px]',
  lg: 'py-2 pr-3 text-sm',
};

interface TreeCheckboxProps {
  checked: boolean;
  indeterminate: boolean;
  disabled?: boolean;
  size: TreeSize;
  onClick: (event: MouseEvent<HTMLInputElement>) => void;
}

function TreeCheckbox({
  checked,
  indeterminate,
  disabled,
  size,
  onClick,
}: TreeCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      tabIndex={-1}
      checked={checked}
      disabled={disabled}
      data-size={size === 'lg' ? 'md' : 'sm'}
      aria-hidden="true"
      onChange={() => {}}
      onClick={onClick}
      className="win-ui-checkbox shrink-0"
    />
  );
}

/**
 * Accessible recursive tree view implementing the WAI-ARIA TreeView keyboard model
 * (`ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, `Home`, `End`, `Enter`, `Space`)
 * with roving `tabIndex`, Windows Fluent 2 Finder-style folder icons, and optional cascading checkboxes.
 *
 * @example
 * ```tsx
 * import { Tree } from 'win-ui/tree';
 *
 * <Tree
 *   aria-label="Project files"
 *   checkable
 *   data={[
 *     {
 *       value: 'src',
 *       label: 'src',
 *       children: [{ value: 'index.ts', label: 'index.ts' }],
 *     },
 *   ]}
 * />
 * ```
 */
const Tree = forwardRef<HTMLUListElement, TreeProps>(
  (
    {
      data,
      expandedValues: controlledExpanded,
      defaultExpandedValues = [],
      onExpandedChange,
      selectedValue: controlledSelected,
      defaultSelectedValue = null,
      onSelect,
      checkable = false,
      checkedValues: controlledChecked,
      defaultCheckedValues = [],
      onCheckedChange,
      showIcons = true,
      levelOffset = 20,
      size = 'md',
      className,
      ...rest
    },
    ref
  ) => {
    const [uncontrolledExpanded, setUncontrolledExpanded] = useState<string[]>(
      defaultExpandedValues
    );
    const [uncontrolledSelected, setUncontrolledSelected] = useState<
      string | null
    >(defaultSelectedValue);
    const [uncontrolledChecked, setUncontrolledChecked] =
      useState<string[]>(defaultCheckedValues);

    const expandedList = controlledExpanded ?? uncontrolledExpanded;
    const selected =
      controlledSelected !== undefined
        ? controlledSelected
        : uncontrolledSelected;
    const checkedList = controlledChecked ?? uncontrolledChecked;

    const expandedSet = useMemo(() => new Set(expandedList), [expandedList]);
    const checkedSet = useMemo(() => new Set(checkedList), [checkedList]);

    const visibleNodes = useMemo(
      () => flattenVisibleNodes(data, expandedSet),
      [data, expandedSet]
    );

    const [focusedValue, setFocusedValue] = useState<string | null>(
      () => visibleNodes[0]?.node.value ?? null
    );

    const activeFocusValue = useMemo(() => {
      if (
        focusedValue &&
        visibleNodes.some((entry) => entry.node.value === focusedValue)
      ) {
        return focusedValue;
      }
      return visibleNodes[0]?.node.value ?? null;
    }, [focusedValue, visibleNodes]);

    const itemRefs = useRef<Map<string, HTMLLIElement>>(new Map());

    const focusNode = useCallback((value: string) => {
      setFocusedValue(value);
      itemRefs.current.get(value)?.focus();
    }, []);

    const setExpanded = useCallback(
      (next: string[]) => {
        if (controlledExpanded === undefined) {
          setUncontrolledExpanded(next);
        }
        onExpandedChange?.(next);
      },
      [controlledExpanded, onExpandedChange]
    );

    const toggleExpand = useCallback(
      (node: TreeNodeData) => {
        if (node.disabled || !node.children?.length) return;
        const next = new Set(expandedSet);
        if (next.has(node.value)) {
          next.delete(node.value);
        } else {
          next.add(node.value);
        }
        setExpanded(Array.from(next));
      },
      [expandedSet, setExpanded]
    );

    const selectNode = useCallback(
      (node: TreeNodeData) => {
        if (node.disabled) return;
        if (controlledSelected === undefined) {
          setUncontrolledSelected(node.value);
        }
        onSelect?.(node.value, node);
      },
      [controlledSelected, onSelect]
    );

    const toggleCheck = useCallback(
      (node: TreeNodeData) => {
        if (node.disabled) return;
        const currentState = getNodeCheckState(node, checkedSet);
        const targetLeaves = getEnabledDescendantLeaves(node);
        const next = new Set(checkedSet);

        if (currentState === 'checked') {
          targetLeaves.forEach((leaf) => next.delete(leaf));
          next.delete(node.value);
        } else {
          targetLeaves.forEach((leaf) => next.add(leaf));
        }

        const nextList = Array.from(next);
        if (controlledChecked === undefined) {
          setUncontrolledChecked(nextList);
        }
        onCheckedChange?.(nextList);
      },
      [checkedSet, controlledChecked, onCheckedChange]
    );

    const handleItemKeyDown = useCallback(
      (meta: VisibleNodeMeta, event: KeyboardEvent<HTMLLIElement>) => {
        const index = visibleNodes.findIndex(
          (item) => item.node.value === meta.node.value
        );
        if (index === -1) return;

        switch (event.key) {
          case 'ArrowDown': {
            event.preventDefault();
            event.stopPropagation();
            const next = visibleNodes[index + 1];
            if (next) focusNode(next.node.value);
            break;
          }
          case 'ArrowUp': {
            event.preventDefault();
            event.stopPropagation();
            const prev = visibleNodes[index - 1];
            if (prev) focusNode(prev.node.value);
            break;
          }
          case 'ArrowRight': {
            event.preventDefault();
            event.stopPropagation();
            if (meta.hasChildren && !meta.node.disabled) {
              if (!expandedSet.has(meta.node.value)) {
                const next = new Set(expandedSet);
                next.add(meta.node.value);
                setExpanded(Array.from(next));
              } else if (meta.node.children?.[0]) {
                focusNode(meta.node.children[0].value);
              }
            }
            break;
          }
          case 'ArrowLeft': {
            event.preventDefault();
            event.stopPropagation();
            if (
              meta.hasChildren &&
              expandedSet.has(meta.node.value) &&
              !meta.node.disabled
            ) {
              const next = new Set(expandedSet);
              next.delete(meta.node.value);
              setExpanded(Array.from(next));
            } else if (meta.parentValue) {
              focusNode(meta.parentValue);
            }
            break;
          }
          case 'Home': {
            event.preventDefault();
            event.stopPropagation();
            if (visibleNodes[0]) {
              focusNode(visibleNodes[0].node.value);
            }
            break;
          }
          case 'End': {
            event.preventDefault();
            event.stopPropagation();
            const last = visibleNodes[visibleNodes.length - 1];
            if (last) {
              focusNode(last.node.value);
            }
            break;
          }
          case 'Enter': {
            event.preventDefault();
            event.stopPropagation();
            if (!meta.node.disabled) {
              selectNode(meta.node);
              if (meta.hasChildren) {
                toggleExpand(meta.node);
              }
            }
            break;
          }
          case ' ': {
            event.preventDefault();
            event.stopPropagation();
            if (!meta.node.disabled) {
              if (checkable) {
                toggleCheck(meta.node);
              } else {
                selectNode(meta.node);
              }
            }
            break;
          }
          default:
            break;
        }
      },
      [
        visibleNodes,
        expandedSet,
        focusNode,
        setExpanded,
        selectNode,
        toggleExpand,
        toggleCheck,
        checkable,
      ]
    );

    const renderNodes = (
      nodes: TreeNodeData[],
      level: number,
      parentValue: string | null
    ): ReactNode =>
      nodes.map((node) => {
        const hasChildren = Boolean(node.children && node.children.length > 0);
        const isExpanded = hasChildren && expandedSet.has(node.value);
        const isSelected = selected === node.value;
        const isFocused = activeFocusValue === node.value;
        const checkState = checkable
          ? getNodeCheckState(node, checkedSet)
          : 'unchecked';
        const meta: VisibleNodeMeta = {
          node,
          level,
          parentValue,
          hasChildren,
        };

        const paddingLeft = 8 + (level - 1) * levelOffset;
        const ariaChecked = checkable
          ? checkState === 'indeterminate'
            ? 'mixed'
            : checkState === 'checked'
          : undefined;

        const iconNode =
          node.icon !== undefined ? (
            node.icon
          ) : showIcons ? (
            hasChildren ? (
              isExpanded ? (
                <FolderOpen
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />
              ) : (
                <Folder
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />
              )
            ) : (
              <FileText
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground"
              />
            )
          ) : null;

        return (
          <li
            key={node.value}
            ref={(el) => {
              if (el) {
                itemRefs.current.set(node.value, el);
              } else {
                itemRefs.current.delete(node.value);
              }
            }}
            role="treeitem"
            aria-level={level}
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-selected={isSelected}
            aria-checked={ariaChecked}
            aria-disabled={node.disabled || undefined}
            tabIndex={isFocused ? 0 : -1}
            onFocus={(event) => {
              event.stopPropagation();
              setFocusedValue(node.value);
            }}
            onKeyDown={(event) => handleItemKeyDown(meta, event)}
            className="list-none rounded-win-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35"
          >
            <div
              onClick={() => {
                if (node.disabled) return;
                focusNode(node.value);
                selectNode(node);
                if (hasChildren) {
                  toggleExpand(node);
                }
              }}
              style={{ paddingLeft: `${paddingLeft}px` }}
              className={cn(
                'flex items-center gap-2 rounded-win-sm font-medium tracking-[-0.01em] select-none',
                'transition-colors duration-150 ease-out motion-reduce:transition-none',
                SIZE_CLASSES[size],
                isSelected
                  ? 'bg-primary-soft text-primary-soft-foreground'
                  : 'text-foreground/90 hover:bg-muted/80',
                node.disabled
                  ? 'cursor-not-allowed opacity-45'
                  : 'cursor-pointer'
              )}
            >
              {hasChildren ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  disabled={node.disabled}
                  onClick={(event) => {
                    event.stopPropagation();
                    focusNode(node.value);
                    toggleExpand(node);
                  }}
                  className="inline-flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                >
                  <ChevronRight
                    className={cn(
                      'size-3.5 transition-transform duration-150 ease-out motion-reduce:transition-none',
                      isExpanded && 'rotate-90'
                    )}
                  />
                </button>
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-block w-4 shrink-0"
                />
              )}

              {checkable ? (
                <TreeCheckbox
                  checked={checkState === 'checked'}
                  indeterminate={checkState === 'indeterminate'}
                  disabled={node.disabled}
                  size={size}
                  onClick={(event) => {
                    event.stopPropagation();
                    focusNode(node.value);
                    toggleCheck(node);
                  }}
                />
              ) : null}

              {iconNode ? (
                <span className="inline-flex shrink-0 items-center">
                  {iconNode}
                </span>
              ) : null}

              <span className="min-w-0 flex-1 truncate">{node.label}</span>
            </div>

            {hasChildren && isExpanded && node.children ? (
              <ul role="group" className="m-0 flex flex-col gap-0.5 p-0 pt-0.5">
                {renderNodes(node.children, level + 1, node.value)}
              </ul>
            ) : null}
          </li>
        );
      });

    return (
      <ul
        ref={ref}
        role="tree"
        className={cn(
          'win-ui m-0 flex w-full min-w-0 flex-col gap-0.5 p-0',
          className
        )}
        {...rest}
      >
        {renderNodes(data, 1, null)}
      </ul>
    );
  }
);

Tree.displayName = 'Tree';

export { Tree };
export type { TreeProps, TreeNodeData, TreeSize };
