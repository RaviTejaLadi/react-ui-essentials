import {
  forwardRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';

/** Spacing preset or CSS length accepted by {@link Group}. */
type GroupGap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number | string;
/** Cross-axis alignment options for {@link Group}. */
type GroupAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
/** Main-axis justification options for {@link Group}. */
type GroupJustify =
  'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
/** Flex wrapping mode for {@link Group}. */
type GroupWrap = 'nowrap' | 'wrap' | 'wrap-reverse';

const GAP_CLASSES: Record<Exclude<GroupGap, number | string>, string> = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-3',
  lg: 'gap-4',
  xl: 'gap-6',
};

const ALIGN_CLASSES: Record<GroupAlign, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
};

const JUSTIFY_CLASSES: Record<GroupJustify, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
  around: 'justify-around',
  evenly: 'justify-evenly',
};

const WRAP_CLASSES: Record<GroupWrap, string> = {
  nowrap: 'flex-nowrap',
  wrap: 'flex-wrap',
  'wrap-reverse': 'flex-wrap-reverse',
};

/**
 * Props for the {@link Group} component.
 */
interface GroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Spacing between items (preset, px number, or CSS length). @default 'md' */
  gap?: GroupGap;
  /** Vertical alignment of items. @default 'center' */
  align?: GroupAlign;
  /** Horizontal distribution of items. @default 'start' */
  justify?: GroupJustify;
  /** Controls line wrapping. @default 'wrap' */
  wrap?: GroupWrap;
  /** Expands every direct child to occupy equal available space. @default false */
  grow?: boolean;
  /** Grouped inline elements. */
  children?: ReactNode;
}

/**
 * Horizontal flex group for composing buttons, controls, and toolbar rows with even spacing.
 *
 * @example
 * ```tsx
 * import { Group } from 'win-ui/group';
 *
 * <Group justify="end" gap="sm">
 *   <button type="button">Cancel</button>
 *   <button type="button">Save</button>
 * </Group>
 * ```
 */
const Group = forwardRef<HTMLDivElement, GroupProps>(
  (
    {
      gap = 'md',
      align = 'center',
      justify = 'start',
      wrap = 'wrap',
      grow = false,
      className,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const gapClass =
      typeof gap === 'string' && gap in GAP_CLASSES
        ? GAP_CLASSES[gap as keyof typeof GAP_CLASSES]
        : undefined;
    const inlineGap =
      gapClass === undefined
        ? typeof gap === 'number'
          ? `${gap}px`
          : gap
        : undefined;

    const inlineStyle: CSSProperties = {
      ...(inlineGap !== undefined ? { gap: inlineGap } : {}),
      ...style,
    };

    return (
      <div
        ref={ref}
        data-grow={grow || undefined}
        className={cn(
          'win-ui',
          'flex min-w-0 flex-row',
          ALIGN_CLASSES[align],
          JUSTIFY_CLASSES[justify],
          WRAP_CLASSES[wrap],
          gapClass,
          grow && '[&>*]:min-w-0 [&>*]:flex-1',
          className
        )}
        style={inlineStyle}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

Group.displayName = 'Group';

export { Group };
export type { GroupProps, GroupGap, GroupAlign, GroupJustify, GroupWrap };
