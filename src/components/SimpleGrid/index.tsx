import {
  forwardRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';

/** Breakpoint keys for responsive {@link SimpleGrid} props. */
type SimpleGridBreakpoint = 'base' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

/** Responsive value map keyed by breakpoint. */
type SimpleGridResponsive<T> = Partial<Record<SimpleGridBreakpoint, T>>;

/** Spacing preset or CSS length accepted by {@link SimpleGrid}. */
type SimpleGridSpacing =
  'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number | string;

const COLS_CLASSES: Record<SimpleGridBreakpoint, Record<number, string>> = {
  base: {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
    7: 'grid-cols-7',
    8: 'grid-cols-8',
    9: 'grid-cols-9',
    10: 'grid-cols-10',
    11: 'grid-cols-11',
    12: 'grid-cols-12',
  },
  sm: {
    1: 'sm:grid-cols-1',
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-3',
    4: 'sm:grid-cols-4',
    5: 'sm:grid-cols-5',
    6: 'sm:grid-cols-6',
    7: 'sm:grid-cols-7',
    8: 'sm:grid-cols-8',
    9: 'sm:grid-cols-9',
    10: 'sm:grid-cols-10',
    11: 'sm:grid-cols-11',
    12: 'sm:grid-cols-12',
  },
  md: {
    1: 'md:grid-cols-1',
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
    5: 'md:grid-cols-5',
    6: 'md:grid-cols-6',
    7: 'md:grid-cols-7',
    8: 'md:grid-cols-8',
    9: 'md:grid-cols-9',
    10: 'md:grid-cols-10',
    11: 'md:grid-cols-11',
    12: 'md:grid-cols-12',
  },
  lg: {
    1: 'lg:grid-cols-1',
    2: 'lg:grid-cols-2',
    3: 'lg:grid-cols-3',
    4: 'lg:grid-cols-4',
    5: 'lg:grid-cols-5',
    6: 'lg:grid-cols-6',
    7: 'lg:grid-cols-7',
    8: 'lg:grid-cols-8',
    9: 'lg:grid-cols-9',
    10: 'lg:grid-cols-10',
    11: 'lg:grid-cols-11',
    12: 'lg:grid-cols-12',
  },
  xl: {
    1: 'xl:grid-cols-1',
    2: 'xl:grid-cols-2',
    3: 'xl:grid-cols-3',
    4: 'xl:grid-cols-4',
    5: 'xl:grid-cols-5',
    6: 'xl:grid-cols-6',
    7: 'xl:grid-cols-7',
    8: 'xl:grid-cols-8',
    9: 'xl:grid-cols-9',
    10: 'xl:grid-cols-10',
    11: 'xl:grid-cols-11',
    12: 'xl:grid-cols-12',
  },
  '2xl': {
    1: '2xl:grid-cols-1',
    2: '2xl:grid-cols-2',
    3: '2xl:grid-cols-3',
    4: '2xl:grid-cols-4',
    5: '2xl:grid-cols-5',
    6: '2xl:grid-cols-6',
    7: '2xl:grid-cols-7',
    8: '2xl:grid-cols-8',
    9: '2xl:grid-cols-9',
    10: '2xl:grid-cols-10',
    11: '2xl:grid-cols-11',
    12: '2xl:grid-cols-12',
  },
};

const GAP_CLASSES: Record<
  SimpleGridBreakpoint,
  Record<Exclude<SimpleGridSpacing, number | string>, string>
> = {
  base: {
    none: 'gap-0',
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-3',
    lg: 'gap-4',
    xl: 'gap-6',
  },
  sm: {
    none: 'sm:gap-0',
    xs: 'sm:gap-1',
    sm: 'sm:gap-2',
    md: 'sm:gap-3',
    lg: 'sm:gap-4',
    xl: 'sm:gap-6',
  },
  md: {
    none: 'md:gap-0',
    xs: 'md:gap-1',
    sm: 'md:gap-2',
    md: 'md:gap-3',
    lg: 'md:gap-4',
    xl: 'md:gap-6',
  },
  lg: {
    none: 'lg:gap-0',
    xs: 'lg:gap-1',
    sm: 'lg:gap-2',
    md: 'lg:gap-3',
    lg: 'lg:gap-4',
    xl: 'lg:gap-6',
  },
  xl: {
    none: 'xl:gap-0',
    xs: 'xl:gap-1',
    sm: 'xl:gap-2',
    md: 'xl:gap-3',
    lg: 'xl:gap-4',
    xl: 'xl:gap-6',
  },
  '2xl': {
    none: '2xl:gap-0',
    xs: '2xl:gap-1',
    sm: '2xl:gap-2',
    md: '2xl:gap-3',
    lg: '2xl:gap-4',
    xl: '2xl:gap-6',
  },
};

const COL_GAP_CLASSES: Record<
  SimpleGridBreakpoint,
  Record<Exclude<SimpleGridSpacing, number | string>, string>
> = {
  base: {
    none: 'gap-x-0',
    xs: 'gap-x-1',
    sm: 'gap-x-2',
    md: 'gap-x-3',
    lg: 'gap-x-4',
    xl: 'gap-x-6',
  },
  sm: {
    none: 'sm:gap-x-0',
    xs: 'sm:gap-x-1',
    sm: 'sm:gap-x-2',
    md: 'sm:gap-x-3',
    lg: 'sm:gap-x-4',
    xl: 'sm:gap-x-6',
  },
  md: {
    none: 'md:gap-x-0',
    xs: 'md:gap-x-1',
    sm: 'md:gap-x-2',
    md: 'md:gap-x-3',
    lg: 'md:gap-x-4',
    xl: 'md:gap-x-6',
  },
  lg: {
    none: 'lg:gap-x-0',
    xs: 'lg:gap-x-1',
    sm: 'lg:gap-x-2',
    md: 'lg:gap-x-3',
    lg: 'lg:gap-x-4',
    xl: 'lg:gap-x-6',
  },
  xl: {
    none: 'xl:gap-x-0',
    xs: 'xl:gap-x-1',
    sm: 'xl:gap-x-2',
    md: 'xl:gap-x-3',
    lg: 'xl:gap-x-4',
    xl: 'xl:gap-x-6',
  },
  '2xl': {
    none: '2xl:gap-x-0',
    xs: '2xl:gap-x-1',
    sm: '2xl:gap-x-2',
    md: '2xl:gap-x-3',
    lg: '2xl:gap-x-4',
    xl: '2xl:gap-x-6',
  },
};

const ROW_GAP_CLASSES: Record<
  SimpleGridBreakpoint,
  Record<Exclude<SimpleGridSpacing, number | string>, string>
> = {
  base: {
    none: 'gap-y-0',
    xs: 'gap-y-1',
    sm: 'gap-y-2',
    md: 'gap-y-3',
    lg: 'gap-y-4',
    xl: 'gap-y-6',
  },
  sm: {
    none: 'sm:gap-y-0',
    xs: 'sm:gap-y-1',
    sm: 'sm:gap-y-2',
    md: 'sm:gap-y-3',
    lg: 'sm:gap-y-4',
    xl: 'sm:gap-y-6',
  },
  md: {
    none: 'md:gap-y-0',
    xs: 'md:gap-y-1',
    sm: 'md:gap-y-2',
    md: 'md:gap-y-3',
    lg: 'md:gap-y-4',
    xl: 'md:gap-y-6',
  },
  lg: {
    none: 'lg:gap-y-0',
    xs: 'lg:gap-y-1',
    sm: 'lg:gap-y-2',
    md: 'lg:gap-y-3',
    lg: 'lg:gap-y-4',
    xl: 'lg:gap-y-6',
  },
  xl: {
    none: 'xl:gap-y-0',
    xs: 'xl:gap-y-1',
    sm: 'xl:gap-y-2',
    md: 'xl:gap-y-3',
    lg: 'xl:gap-y-4',
    xl: 'xl:gap-y-6',
  },
  '2xl': {
    none: '2xl:gap-y-0',
    xs: '2xl:gap-y-1',
    sm: '2xl:gap-y-2',
    md: '2xl:gap-y-3',
    lg: '2xl:gap-y-4',
    xl: '2xl:gap-y-6',
  },
};

const BREAKPOINTS: readonly SimpleGridBreakpoint[] = [
  'base',
  'sm',
  'md',
  'lg',
  'xl',
  '2xl',
];

function applyResponsiveSpacing(
  value:
    SimpleGridSpacing | SimpleGridResponsive<SimpleGridSpacing> | undefined,
  map: typeof GAP_CLASSES,
  cssKey: 'gap' | 'columnGap' | 'rowGap',
  classes: string[],
  inlineStyle: CSSProperties
) {
  if (value === undefined) return;
  if (typeof value === 'object' && value !== null) {
    BREAKPOINTS.forEach((bp) => {
      const entry = value[bp];
      if (entry === undefined) return;
      if (typeof entry === 'string' && entry in map[bp]) {
        classes.push(map[bp][entry as keyof (typeof map)[typeof bp]]);
      } else if (bp === 'base') {
        inlineStyle[cssKey] = typeof entry === 'number' ? `${entry}px` : entry;
      }
    });
    return;
  }

  if (typeof value === 'string' && value in map.base) {
    classes.push(map.base[value as keyof typeof map.base]);
  } else {
    inlineStyle[cssKey] = typeof value === 'number' ? `${value}px` : value;
  }
}

/**
 * Props for the {@link SimpleGrid} component.
 */
interface SimpleGridProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of equal-width columns or a responsive breakpoint object. @default 1 */
  cols?: number | SimpleGridResponsive<number>;
  /** Gap between items (or horizontal gap when `verticalSpacing` is set). @default 'md' */
  spacing?: SimpleGridSpacing | SimpleGridResponsive<SimpleGridSpacing>;
  /** Optional vertical gap override between rows. */
  verticalSpacing?: SimpleGridSpacing | SimpleGridResponsive<SimpleGridSpacing>;
  /** Grid items. */
  children?: ReactNode;
}

/**
 * Equal-width responsive CSS Grid layout accepting numeric or breakpoint-mapped `cols` and `spacing`.
 *
 * @example
 * ```tsx
 * import { SimpleGrid } from 'win-ui/simple-grid';
 *
 * <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
 *   <div>Card 1</div>
 *   <div>Card 2</div>
 *   <div>Card 3</div>
 *   <div>Card 4</div>
 * </SimpleGrid>
 * ```
 */
const SimpleGrid = forwardRef<HTMLDivElement, SimpleGridProps>(
  (
    {
      cols = 1,
      spacing = 'md',
      verticalSpacing,
      className,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const classes: string[] = ['grid', 'min-w-0'];
    const inlineStyle: CSSProperties = {};

    if (typeof cols === 'object' && cols !== null) {
      BREAKPOINTS.forEach((bp) => {
        const count = cols[bp];
        if (count === undefined) return;
        const clamped = Math.max(1, Math.floor(count));
        const cls = COLS_CLASSES[bp][clamped];
        if (cls) {
          classes.push(cls);
        } else if (bp === 'base') {
          inlineStyle.gridTemplateColumns = `repeat(${clamped}, minmax(0, 1fr))`;
        }
      });
    } else {
      const clamped = Math.max(1, Math.floor(cols));
      const cls = COLS_CLASSES.base[clamped];
      if (cls) {
        classes.push(cls);
      } else {
        inlineStyle.gridTemplateColumns = `repeat(${clamped}, minmax(0, 1fr))`;
      }
    }

    if (verticalSpacing !== undefined) {
      applyResponsiveSpacing(
        spacing,
        COL_GAP_CLASSES,
        'columnGap',
        classes,
        inlineStyle
      );
      applyResponsiveSpacing(
        verticalSpacing,
        ROW_GAP_CLASSES,
        'rowGap',
        classes,
        inlineStyle
      );
    } else {
      applyResponsiveSpacing(spacing, GAP_CLASSES, 'gap', classes, inlineStyle);
    }

    return (
      <div
        ref={ref}
        className={cn('win-ui', classes, className)}
        style={{ ...inlineStyle, ...style }}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

SimpleGrid.displayName = 'SimpleGrid';

export { SimpleGrid };
export type {
  SimpleGridProps,
  SimpleGridSpacing,
  SimpleGridBreakpoint,
  SimpleGridResponsive,
};
