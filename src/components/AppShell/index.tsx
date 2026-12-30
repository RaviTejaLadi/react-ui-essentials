import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';

/** Responsive collapse breakpoint for {@link AppShell} side panels. */
type AppShellBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Preset or custom padding value for {@link AppShellMain}. */
type AppShellPadding =
  'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number | string;

/** Structural arrangement of header/footer relative to navbar/aside. */
type AppShellLayout = 'default' | 'alt';

/** Positioning mode for {@link AppShellHeader} and {@link AppShellFooter}. */
type AppShellPosition = 'fixed' | 'sticky' | 'static';

/** Configuration for the header region inside {@link AppShell}. */
interface AppShellHeaderConfig {
  /** Height of the header (number interpreted as px). */
  height: number | string;
  /** Collapses the header off-screen when `true`. @default false */
  collapsed?: boolean;
  /** Adds top padding offset to `AppShellMain` when fixed. @default true */
  offset?: boolean;
  /** Positioning mode synced with `AppShellHeader`. @default 'fixed' */
  position?: AppShellPosition;
}

/** Configuration for the footer region inside {@link AppShell}. */
interface AppShellFooterConfig {
  /** Height of the footer (number interpreted as px). */
  height: number | string;
  /** Collapses the footer off-screen when `true`. @default false */
  collapsed?: boolean;
  /** Adds bottom padding offset to `AppShellMain` when fixed. @default true */
  offset?: boolean;
  /** Positioning mode synced with `AppShellFooter`. @default 'fixed' */
  position?: AppShellPosition;
}

/** Configuration for the left navigation sidebar inside {@link AppShell}. */
interface AppShellNavbarConfig {
  /** Width of the navbar (number interpreted as px). */
  width: number | string;
  /** Breakpoint at which desktop layout activates. @default 'md' */
  breakpoint?: AppShellBreakpoint;
  /** Independent collapse flags for mobile and desktop viewports. */
  collapsed?: {
    mobile?: boolean;
    desktop?: boolean;
  };
}

/** Configuration for the right auxiliary aside inside {@link AppShell}. */
interface AppShellAsideConfig {
  /** Width of the aside (number interpreted as px). */
  width: number | string;
  /** Breakpoint at which desktop layout activates. @default 'md' */
  breakpoint?: AppShellBreakpoint;
  /** Independent collapse flags for mobile and desktop viewports. */
  collapsed?: {
    mobile?: boolean;
    desktop?: boolean;
  };
}

interface AppShellContextValue {
  layout: AppShellLayout;
  withBorder: boolean;
  zIndex: number;
  disabled: boolean;
  isContained: boolean;
  header?: AppShellHeaderConfig;
  footer?: AppShellFooterConfig;
  navbar?: AppShellNavbarConfig;
  aside?: AppShellAsideConfig;
  headerPosition: AppShellPosition;
  footerPosition: AppShellPosition;
  setHeaderPosition: (pos: AppShellPosition) => void;
  setFooterPosition: (pos: AppShellPosition) => void;
  headerId: string;
  navbarId: string;
  asideId: string;
  footerId: string;
  mainId: string;
}

const AppShellContext = createContext<AppShellContextValue | null>(null);

/**
 * Returns the nearest {@link AppShell} layout context.
 * Throws if used outside an `<AppShell>` root.
 */
function useAppShellContext(): AppShellContextValue {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    throw new Error(
      'AppShell compound components must be rendered inside <AppShell>.'
    );
  }
  return ctx;
}

const PADDING_MAP: Record<'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl', string> = {
  none: '0px',
  xs: '0.5rem',
  sm: '0.75rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem',
};

function toCssSize(
  value: number | string | undefined,
  fallback = '0px'
): string {
  if (value === undefined) return fallback;
  return typeof value === 'number' ? `${value}px` : value;
}

function toPaddingValue(value: AppShellPadding | undefined): string {
  if (value === undefined) return PADDING_MAP.md;
  if (typeof value === 'number') return `${value}px`;
  if (value in PADDING_MAP) {
    return PADDING_MAP[value as keyof typeof PADDING_MAP];
  }
  return value;
}

const NAVBAR_TRANSFORM_CLASSES: Record<
  AppShellBreakpoint,
  {
    desktopShown: string;
    desktopHidden: string;
  }
> = {
  xs: {
    desktopShown: 'min-[480px]:translate-x-0 min-[480px]:pointer-events-auto',
    desktopHidden:
      'min-[480px]:-translate-x-full min-[480px]:pointer-events-none',
  },
  sm: {
    desktopShown: 'sm:translate-x-0 sm:pointer-events-auto',
    desktopHidden: 'sm:-translate-x-full sm:pointer-events-none',
  },
  md: {
    desktopShown: 'md:translate-x-0 md:pointer-events-auto',
    desktopHidden: 'md:-translate-x-full md:pointer-events-none',
  },
  lg: {
    desktopShown: 'lg:translate-x-0 lg:pointer-events-auto',
    desktopHidden: 'lg:-translate-x-full lg:pointer-events-none',
  },
  xl: {
    desktopShown: 'xl:translate-x-0 xl:pointer-events-auto',
    desktopHidden: 'xl:-translate-x-full xl:pointer-events-none',
  },
};

const ASIDE_TRANSFORM_CLASSES: Record<
  AppShellBreakpoint,
  {
    desktopShown: string;
    desktopHidden: string;
  }
> = {
  xs: {
    desktopShown: 'min-[480px]:translate-x-0 min-[480px]:pointer-events-auto',
    desktopHidden:
      'min-[480px]:translate-x-full min-[480px]:pointer-events-none',
  },
  sm: {
    desktopShown: 'sm:translate-x-0 sm:pointer-events-auto',
    desktopHidden: 'sm:translate-x-full sm:pointer-events-none',
  },
  md: {
    desktopShown: 'md:translate-x-0 md:pointer-events-auto',
    desktopHidden: 'md:translate-x-full md:pointer-events-none',
  },
  lg: {
    desktopShown: 'lg:translate-x-0 lg:pointer-events-auto',
    desktopHidden: 'lg:translate-x-full lg:pointer-events-none',
  },
  xl: {
    desktopShown: 'xl:translate-x-0 xl:pointer-events-auto',
    desktopHidden: 'xl:translate-x-full xl:pointer-events-none',
  },
};

const MAIN_PL_CLASSES: Record<AppShellBreakpoint, string> = {
  xs: 'min-[480px]:pl-[calc(var(--app-shell-navbar-offset)+var(--app-shell-padding))]',
  sm: 'sm:pl-[calc(var(--app-shell-navbar-offset)+var(--app-shell-padding))]',
  md: 'md:pl-[calc(var(--app-shell-navbar-offset)+var(--app-shell-padding))]',
  lg: 'lg:pl-[calc(var(--app-shell-navbar-offset)+var(--app-shell-padding))]',
  xl: 'xl:pl-[calc(var(--app-shell-navbar-offset)+var(--app-shell-padding))]',
};

const MAIN_PR_CLASSES: Record<AppShellBreakpoint, string> = {
  xs: 'min-[480px]:pr-[calc(var(--app-shell-aside-offset)+var(--app-shell-padding))]',
  sm: 'sm:pr-[calc(var(--app-shell-aside-offset)+var(--app-shell-padding))]',
  md: 'md:pr-[calc(var(--app-shell-aside-offset)+var(--app-shell-padding))]',
  lg: 'lg:pr-[calc(var(--app-shell-aside-offset)+var(--app-shell-padding))]',
  xl: 'xl:pr-[calc(var(--app-shell-aside-offset)+var(--app-shell-padding))]',
};

const ALT_LEFT_CLASSES: Record<AppShellBreakpoint, string> = {
  xs: 'min-[480px]:left-[var(--app-shell-navbar-offset)]',
  sm: 'sm:left-[var(--app-shell-navbar-offset)]',
  md: 'md:left-[var(--app-shell-navbar-offset)]',
  lg: 'lg:left-[var(--app-shell-navbar-offset)]',
  xl: 'xl:left-[var(--app-shell-navbar-offset)]',
};

const ALT_RIGHT_CLASSES: Record<AppShellBreakpoint, string> = {
  xs: 'min-[480px]:right-[var(--app-shell-aside-offset)]',
  sm: 'sm:right-[var(--app-shell-aside-offset)]',
  md: 'md:right-[var(--app-shell-aside-offset)]',
  lg: 'lg:right-[var(--app-shell-aside-offset)]',
  xl: 'xl:right-[var(--app-shell-aside-offset)]',
};

const ALT_ML_CLASSES: Record<AppShellBreakpoint, string> = {
  xs: 'min-[480px]:ml-[var(--app-shell-navbar-offset)] min-[480px]:w-auto',
  sm: 'sm:ml-[var(--app-shell-navbar-offset)] sm:w-auto',
  md: 'md:ml-[var(--app-shell-navbar-offset)] md:w-auto',
  lg: 'lg:ml-[var(--app-shell-navbar-offset)] lg:w-auto',
  xl: 'xl:ml-[var(--app-shell-navbar-offset)] xl:w-auto',
};

const ALT_MR_CLASSES: Record<AppShellBreakpoint, string> = {
  xs: 'min-[480px]:mr-[var(--app-shell-aside-offset)] min-[480px]:w-auto',
  sm: 'sm:mr-[var(--app-shell-aside-offset)] sm:w-auto',
  md: 'md:mr-[var(--app-shell-aside-offset)] md:w-auto',
  lg: 'lg:mr-[var(--app-shell-aside-offset)] lg:w-auto',
  xl: 'xl:mr-[var(--app-shell-aside-offset)] xl:w-auto',
};

const NAVBAR_BORDER_CLASSES: Record<
  AppShellBreakpoint,
  { shown: string; hidden: string }
> = {
  xs: { shown: 'min-[480px]:border-r', hidden: 'min-[480px]:border-r-0' },
  sm: { shown: 'sm:border-r', hidden: 'sm:border-r-0' },
  md: { shown: 'md:border-r', hidden: 'md:border-r-0' },
  lg: { shown: 'lg:border-r', hidden: 'lg:border-r-0' },
  xl: { shown: 'xl:border-r', hidden: 'xl:border-r-0' },
};

const ASIDE_BORDER_CLASSES: Record<
  AppShellBreakpoint,
  { shown: string; hidden: string }
> = {
  xs: { shown: 'min-[480px]:border-l', hidden: 'min-[480px]:border-l-0' },
  sm: { shown: 'sm:border-l', hidden: 'sm:border-l-0' },
  md: { shown: 'md:border-l', hidden: 'md:border-l-0' },
  lg: { shown: 'lg:border-l', hidden: 'lg:border-l-0' },
  xl: { shown: 'xl:border-l', hidden: 'xl:border-l-0' },
};

/**
 * Props for the {@link AppShell} root layout container.
 */
interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** Header height, collapse state, and offset configuration. */
  header?: AppShellHeaderConfig;
  /** Footer height, collapse state, and offset configuration. */
  footer?: AppShellFooterConfig;
  /** Left navigation sidebar width, breakpoint, and responsive collapse configuration. */
  navbar?: AppShellNavbarConfig;
  /** Right auxiliary sidebar width, breakpoint, and responsive collapse configuration. */
  aside?: AppShellAsideConfig;
  /** Content area padding applied to `AppShellMain`. @default 'md' */
  padding?: AppShellPadding;
  /** Controls whether sidebars span full height (`'alt'`) or sit between header and footer (`'default'`). @default 'default' */
  layout?: AppShellLayout;
  /** Renders subtle Windows Fluent 2 hairline borders on shell regions. @default true */
  withBorder?: boolean;
  /** Base z-index for fixed/sticky shell chrome. @default 20 */
  zIndex?: number;
  /** Disables fixed offsets and collapses shell layout chrome spacing. @default false */
  disabled?: boolean;
  /** Shell regions (`AppShellHeader`, `AppShellNavbar`, `AppShellMain`, `AppShellAside`, `AppShellFooter`). */
  children?: ReactNode;
}

/**
 * Responsive application chrome shell with coordinated CSS layout tokens,
 * collapsible sidebars, and sticky or fixed header/footer offsets.
 *
 * @example
 * ```tsx
 * import {
 *   AppShell,
 *   AppShellHeader,
 *   AppShellNavbar,
 *   AppShellMain,
 * } from 'win-ui/app-shell';
 *
 * <AppShell
 *   header={{ height: 52 }}
 *   navbar={{ width: 240, breakpoint: 'md', collapsed: { mobile: !open } }}
 *   padding="lg"
 * >
 *   <AppShellHeader>Top bar</AppShellHeader>
 *   <AppShellNavbar>Navigation</AppShellNavbar>
 *   <AppShellMain>Content</AppShellMain>
 * </AppShell>
 * ```
 */
const AppShell = forwardRef<HTMLDivElement, AppShellProps>(
  (
    {
      header,
      footer,
      navbar,
      aside,
      padding = 'md',
      layout = 'default',
      withBorder = true,
      zIndex = 20,
      disabled = false,
      className,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const headerId = useStableId('app-shell-header');
    const navbarId = useStableId('app-shell-navbar');
    const asideId = useStableId('app-shell-aside');
    const footerId = useStableId('app-shell-footer');
    const mainId = useStableId('app-shell-main');

    const [headerPosOverride, setHeaderPosOverride] =
      useState<AppShellPosition | null>(null);
    const [footerPosOverride, setFooterPosOverride] =
      useState<AppShellPosition | null>(null);

    const setHeaderPosition = useCallback((pos: AppShellPosition) => {
      setHeaderPosOverride(pos);
    }, []);

    const setFooterPosition = useCallback((pos: AppShellPosition) => {
      setFooterPosOverride(pos);
    }, []);

    const headerPosition: AppShellPosition =
      headerPosOverride ?? header?.position ?? 'fixed';
    const footerPosition: AppShellPosition =
      footerPosOverride ?? footer?.position ?? 'fixed';
    const isContained =
      headerPosition === 'static' || footerPosition === 'static';

    const headerHeight =
      !disabled && header && !header.collapsed
        ? toCssSize(header.height)
        : '0px';
    const footerHeight =
      !disabled && footer && !footer.collapsed
        ? toCssSize(footer.height)
        : '0px';

    const shouldOffsetHeader =
      !disabled &&
      header &&
      !header.collapsed &&
      header.offset !== false &&
      headerPosition === 'fixed';
    const shouldOffsetFooter =
      !disabled &&
      footer &&
      !footer.collapsed &&
      footer.offset !== false &&
      footerPosition === 'fixed';

    const navbarWidth = !disabled && navbar ? toCssSize(navbar.width) : '0px';
    const navbarOffset =
      !disabled && navbar && !navbar.collapsed?.desktop
        ? toCssSize(navbar.width)
        : '0px';

    const asideWidth = !disabled && aside ? toCssSize(aside.width) : '0px';
    const asideOffset =
      !disabled && aside && !aside.collapsed?.desktop
        ? toCssSize(aside.width)
        : '0px';

    const cssVars = {
      '--app-shell-header-height': headerHeight,
      '--app-shell-footer-height': footerHeight,
      '--app-shell-header-offset': shouldOffsetHeader ? headerHeight : '0px',
      '--app-shell-footer-offset': shouldOffsetFooter ? footerHeight : '0px',
      '--app-shell-navbar-width': navbarWidth,
      '--app-shell-navbar-offset': navbarOffset,
      '--app-shell-aside-width': asideWidth,
      '--app-shell-aside-offset': asideOffset,
      '--app-shell-padding': toPaddingValue(padding),
      ...style,
    } as CSSProperties;

    const contextValue = useMemo<AppShellContextValue>(
      () => ({
        layout,
        withBorder,
        zIndex,
        disabled,
        isContained,
        header,
        footer,
        navbar,
        aside,
        headerPosition,
        footerPosition,
        setHeaderPosition,
        setFooterPosition,
        headerId,
        navbarId,
        asideId,
        footerId,
        mainId,
      }),
      [
        layout,
        withBorder,
        zIndex,
        disabled,
        isContained,
        header,
        footer,
        navbar,
        aside,
        headerPosition,
        footerPosition,
        setHeaderPosition,
        setFooterPosition,
        headerId,
        navbarId,
        asideId,
        footerId,
        mainId,
      ]
    );

    return (
      <AppShellContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-layout={layout}
          data-contained={isContained || undefined}
          data-disabled={disabled || undefined}
          className={cn(
            'win-ui',
            'relative flex w-full flex-col bg-background text-foreground',
            isContained ? 'h-full min-h-0 overflow-hidden' : 'min-h-screen',
            className
          )}
          style={cssVars}
          {...rest}
        >
          {children}
        </div>
      </AppShellContext.Provider>
    );
  }
);

AppShell.displayName = 'AppShell';

/**
 * Props for {@link AppShellHeader}.
 */
interface AppShellHeaderProps extends HTMLAttributes<HTMLElement> {
  /** Overrides shell border visibility for the header. */
  withBorder?: boolean;
  /** Overrides header positioning (`'fixed'`, `'sticky'`, or `'static'`). */
  position?: AppShellPosition;
  /** Overrides the shell z-index for the header. */
  zIndex?: number;
  /** Header content. */
  children?: ReactNode;
}

/**
 * Translucent top header landmark for {@link AppShell}.
 */
const AppShellHeader = forwardRef<HTMLElement, AppShellHeaderProps>(
  (
    {
      withBorder: withBorderProp,
      position: positionProp,
      zIndex: zIndexProp,
      className,
      style,
      id,
      children,
      ...rest
    },
    ref
  ) => {
    const ctx = useAppShellContext();
    const resolvedPosition = positionProp ?? ctx.header?.position ?? 'fixed';
    const resolvedBorder = withBorderProp ?? ctx.withBorder;
    const isCollapsed = Boolean(ctx.disabled || ctx.header?.collapsed);
    const resolvedZIndex = zIndexProp ?? ctx.zIndex + 2;

    const { setHeaderPosition } = ctx;
    useEffect(() => {
      if (positionProp) {
        setHeaderPosition(positionProp);
      }
    }, [positionProp, setHeaderPosition]);

    const navbarBp = ctx.navbar?.breakpoint ?? 'md';
    const asideBp = ctx.aside?.breakpoint ?? 'md';

    return (
      <header
        ref={ref}
        id={id ?? ctx.headerId}
        data-position={resolvedPosition}
        data-collapsed={isCollapsed || undefined}
        aria-hidden={isCollapsed || undefined}
        className={cn(
          'flex w-full shrink-0 items-center bg-card/85 backdrop-blur-md',
          'transition-[transform,left,right,margin,height] duration-200 ease-out motion-reduce:transition-none',
          resolvedBorder && !isCollapsed && 'border-b border-border',
          resolvedPosition === 'fixed' && 'fixed inset-x-0 top-0',
          resolvedPosition === 'sticky' && 'sticky top-0',
          resolvedPosition === 'static' && 'relative',
          resolvedPosition === 'fixed' &&
            ctx.layout === 'alt' &&
            ctx.navbar &&
            ALT_LEFT_CLASSES[navbarBp],
          resolvedPosition === 'fixed' &&
            ctx.layout === 'alt' &&
            ctx.aside &&
            ALT_RIGHT_CLASSES[asideBp],
          resolvedPosition !== 'fixed' &&
            ctx.layout === 'alt' &&
            ctx.navbar &&
            ALT_ML_CLASSES[navbarBp],
          resolvedPosition !== 'fixed' &&
            ctx.layout === 'alt' &&
            ctx.aside &&
            ALT_MR_CLASSES[asideBp],
          isCollapsed &&
            'overflow-hidden -translate-y-full pointer-events-none',
          className
        )}
        style={{
          height: 'var(--app-shell-header-height)',
          zIndex: resolvedPosition === 'static' ? undefined : resolvedZIndex,
          ...style,
        }}
        {...rest}
      >
        {children}
      </header>
    );
  }
);

AppShellHeader.displayName = 'AppShellHeader';

/**
 * Props for {@link AppShellNavbar}.
 */
interface AppShellNavbarProps extends HTMLAttributes<HTMLElement> {
  /** Overrides shell border visibility for the navbar. */
  withBorder?: boolean;
  /** Overrides the shell z-index for the navbar. */
  zIndex?: number;
  /** Navigation content. */
  children?: ReactNode;
}

/**
 * Collapsible left sidebar navigation landmark for {@link AppShell}.
 */
const AppShellNavbar = forwardRef<HTMLElement, AppShellNavbarProps>(
  (
    {
      withBorder: withBorderProp,
      zIndex: zIndexProp,
      className,
      style,
      id,
      'aria-label': ariaLabel = 'Sidebar navigation',
      children,
      ...rest
    },
    ref
  ) => {
    const ctx = useAppShellContext();
    const resolvedBorder = withBorderProp ?? ctx.withBorder;
    const breakpoint = ctx.navbar?.breakpoint ?? 'md';
    const mobileCollapsed = Boolean(
      ctx.disabled || ctx.navbar?.collapsed?.mobile
    );
    const desktopCollapsed = Boolean(
      ctx.disabled || ctx.navbar?.collapsed?.desktop
    );
    const fullyCollapsed = mobileCollapsed && desktopCollapsed;
    const resolvedZIndex =
      zIndexProp ?? (ctx.layout === 'alt' ? ctx.zIndex + 3 : ctx.zIndex + 1);

    const bpClasses = NAVBAR_TRANSFORM_CLASSES[breakpoint];

    return (
      <nav
        ref={ref}
        id={id ?? ctx.navbarId}
        aria-label={ariaLabel}
        aria-hidden={fullyCollapsed || undefined}
        data-collapsed-mobile={mobileCollapsed || undefined}
        data-collapsed-desktop={desktopCollapsed || undefined}
        className={cn(
          ctx.isContained ? 'absolute left-0' : 'fixed left-0',
          'flex flex-col overflow-y-auto bg-card/90 backdrop-blur-md',
          'transition-[transform,top,bottom,width] duration-200 ease-out motion-reduce:transition-none',
          resolvedBorder &&
            cn(
              'border-border',
              mobileCollapsed ? 'border-r-0' : 'border-r',
              desktopCollapsed
                ? NAVBAR_BORDER_CLASSES[breakpoint].hidden
                : NAVBAR_BORDER_CLASSES[breakpoint].shown
            ),
          mobileCollapsed
            ? '-translate-x-full pointer-events-none'
            : 'translate-x-0 pointer-events-auto',
          desktopCollapsed ? bpClasses.desktopHidden : bpClasses.desktopShown,
          className
        )}
        style={{
          width: 'var(--app-shell-navbar-width)',
          top:
            ctx.layout === 'alt'
              ? '0px'
              : ctx.isContained
                ? 'var(--app-shell-header-height)'
                : 'var(--app-shell-header-offset)',
          bottom:
            ctx.layout === 'alt'
              ? '0px'
              : ctx.isContained
                ? 'var(--app-shell-footer-height)'
                : 'var(--app-shell-footer-offset)',
          zIndex: resolvedZIndex,
          ...style,
        }}
        {...rest}
      >
        {children}
      </nav>
    );
  }
);

AppShellNavbar.displayName = 'AppShellNavbar';

/**
 * Props for {@link AppShellAside}.
 */
interface AppShellAsideProps extends HTMLAttributes<HTMLElement> {
  /** Overrides shell border visibility for the aside panel. */
  withBorder?: boolean;
  /** Overrides the shell z-index for the aside panel. */
  zIndex?: number;
  /** Auxiliary sidebar content. */
  children?: ReactNode;
}

/**
 * Collapsible right auxiliary sidebar landmark for {@link AppShell}.
 */
const AppShellAside = forwardRef<HTMLElement, AppShellAsideProps>(
  (
    {
      withBorder: withBorderProp,
      zIndex: zIndexProp,
      className,
      style,
      id,
      'aria-label': ariaLabel = 'Auxiliary panel',
      children,
      ...rest
    },
    ref
  ) => {
    const ctx = useAppShellContext();
    const resolvedBorder = withBorderProp ?? ctx.withBorder;
    const breakpoint = ctx.aside?.breakpoint ?? 'md';
    const mobileCollapsed = Boolean(
      ctx.disabled || ctx.aside?.collapsed?.mobile
    );
    const desktopCollapsed = Boolean(
      ctx.disabled || ctx.aside?.collapsed?.desktop
    );
    const fullyCollapsed = mobileCollapsed && desktopCollapsed;
    const resolvedZIndex =
      zIndexProp ?? (ctx.layout === 'alt' ? ctx.zIndex + 3 : ctx.zIndex + 1);

    const bpClasses = ASIDE_TRANSFORM_CLASSES[breakpoint];

    return (
      <aside
        ref={ref}
        id={id ?? ctx.asideId}
        aria-label={ariaLabel}
        aria-hidden={fullyCollapsed || undefined}
        data-collapsed-mobile={mobileCollapsed || undefined}
        data-collapsed-desktop={desktopCollapsed || undefined}
        className={cn(
          ctx.isContained ? 'absolute right-0' : 'fixed right-0',
          'flex flex-col overflow-y-auto bg-card/90 backdrop-blur-md',
          'transition-[transform,top,bottom,width] duration-200 ease-out motion-reduce:transition-none',
          resolvedBorder &&
            cn(
              'border-border',
              mobileCollapsed ? 'border-l-0' : 'border-l',
              desktopCollapsed
                ? ASIDE_BORDER_CLASSES[breakpoint].hidden
                : ASIDE_BORDER_CLASSES[breakpoint].shown
            ),
          mobileCollapsed
            ? 'translate-x-full pointer-events-none'
            : 'translate-x-0 pointer-events-auto',
          desktopCollapsed ? bpClasses.desktopHidden : bpClasses.desktopShown,
          className
        )}
        style={{
          width: 'var(--app-shell-aside-width)',
          top:
            ctx.layout === 'alt'
              ? '0px'
              : ctx.isContained
                ? 'var(--app-shell-header-height)'
                : 'var(--app-shell-header-offset)',
          bottom:
            ctx.layout === 'alt'
              ? '0px'
              : ctx.isContained
                ? 'var(--app-shell-footer-height)'
                : 'var(--app-shell-footer-offset)',
          zIndex: resolvedZIndex,
          ...style,
        }}
        {...rest}
      >
        {children}
      </aside>
    );
  }
);

AppShellAside.displayName = 'AppShellAside';

/**
 * Props for {@link AppShellFooter}.
 */
interface AppShellFooterProps extends HTMLAttributes<HTMLElement> {
  /** Overrides shell border visibility for the footer. */
  withBorder?: boolean;
  /** Overrides footer positioning (`'fixed'`, `'sticky'`, or `'static'`). */
  position?: AppShellPosition;
  /** Overrides the shell z-index for the footer. */
  zIndex?: number;
  /** Footer content. */
  children?: ReactNode;
}

/**
 * Bottom footer landmark for {@link AppShell}.
 */
const AppShellFooter = forwardRef<HTMLElement, AppShellFooterProps>(
  (
    {
      withBorder: withBorderProp,
      position: positionProp,
      zIndex: zIndexProp,
      className,
      style,
      id,
      children,
      ...rest
    },
    ref
  ) => {
    const ctx = useAppShellContext();
    const resolvedPosition = positionProp ?? ctx.footer?.position ?? 'fixed';
    const resolvedBorder = withBorderProp ?? ctx.withBorder;
    const isCollapsed = Boolean(ctx.disabled || ctx.footer?.collapsed);
    const resolvedZIndex = zIndexProp ?? ctx.zIndex + 2;

    const { setFooterPosition } = ctx;
    useEffect(() => {
      if (positionProp) {
        setFooterPosition(positionProp);
      }
    }, [positionProp, setFooterPosition]);

    const navbarBp = ctx.navbar?.breakpoint ?? 'md';
    const asideBp = ctx.aside?.breakpoint ?? 'md';

    return (
      <footer
        ref={ref}
        id={id ?? ctx.footerId}
        data-position={resolvedPosition}
        data-collapsed={isCollapsed || undefined}
        aria-hidden={isCollapsed || undefined}
        className={cn(
          'flex w-full shrink-0 items-center bg-card/85 backdrop-blur-md',
          'transition-[transform,left,right,margin,height] duration-200 ease-out motion-reduce:transition-none',
          resolvedBorder && !isCollapsed && 'border-t border-border',
          resolvedPosition === 'fixed' && 'fixed inset-x-0 bottom-0',
          resolvedPosition === 'sticky' && 'sticky bottom-0',
          resolvedPosition === 'static' && 'relative',
          resolvedPosition === 'fixed' &&
            ctx.layout === 'alt' &&
            ctx.navbar &&
            ALT_LEFT_CLASSES[navbarBp],
          resolvedPosition === 'fixed' &&
            ctx.layout === 'alt' &&
            ctx.aside &&
            ALT_RIGHT_CLASSES[asideBp],
          resolvedPosition !== 'fixed' &&
            ctx.layout === 'alt' &&
            ctx.navbar &&
            ALT_ML_CLASSES[navbarBp],
          resolvedPosition !== 'fixed' &&
            ctx.layout === 'alt' &&
            ctx.aside &&
            ALT_MR_CLASSES[asideBp],
          isCollapsed && 'overflow-hidden translate-y-full pointer-events-none',
          className
        )}
        style={{
          height: 'var(--app-shell-footer-height)',
          zIndex: resolvedPosition === 'static' ? undefined : resolvedZIndex,
          ...style,
        }}
        {...rest}
      >
        {children}
      </footer>
    );
  }
);

AppShellFooter.displayName = 'AppShellFooter';

/**
 * Props for {@link AppShellMain}.
 */
interface AppShellMainProps extends HTMLAttributes<HTMLElement> {
  /** Primary page content. */
  children?: ReactNode;
}

/**
 * Primary `<main>` content region inside {@link AppShell}.
 * Automatically offsets itself around fixed header, footer, navbar, and aside panels.
 */
const AppShellMain = forwardRef<HTMLElement, AppShellMainProps>(
  ({ className, style, id, children, ...rest }, ref) => {
    const ctx = useAppShellContext();
    const navbarBp = ctx.navbar?.breakpoint ?? 'md';
    const asideBp = ctx.aside?.breakpoint ?? 'md';

    return (
      <main
        ref={ref}
        id={id ?? ctx.mainId}
        className={cn(
          'min-h-0 min-w-0 flex-1 bg-background text-foreground',
          'transition-[padding] duration-200 ease-out motion-reduce:transition-none',
          'pl-[var(--app-shell-padding)] pr-[var(--app-shell-padding)]',
          ctx.isContained && 'overflow-y-auto',
          ctx.navbar && MAIN_PL_CLASSES[navbarBp],
          ctx.aside && MAIN_PR_CLASSES[asideBp],
          className
        )}
        style={{
          paddingTop:
            'calc(var(--app-shell-header-offset) + var(--app-shell-padding))',
          paddingBottom:
            'calc(var(--app-shell-footer-offset) + var(--app-shell-padding))',
          ...style,
        }}
        {...rest}
      >
        {children}
      </main>
    );
  }
);

AppShellMain.displayName = 'AppShellMain';

const AppShellCompound = Object.assign(AppShell, {
  Header: AppShellHeader,
  Navbar: AppShellNavbar,
  Aside: AppShellAside,
  Footer: AppShellFooter,
  Main: AppShellMain,
});

export {
  AppShellCompound as AppShell,
  AppShellHeader,
  AppShellNavbar,
  AppShellAside,
  AppShellFooter,
  AppShellMain,
  useAppShellContext,
};
export type {
  AppShellProps,
  AppShellHeaderProps,
  AppShellNavbarProps,
  AppShellAsideProps,
  AppShellFooterProps,
  AppShellMainProps,
  AppShellBreakpoint,
  AppShellPadding,
  AppShellLayout,
  AppShellPosition,
  AppShellHeaderConfig,
  AppShellFooterConfig,
  AppShellNavbarConfig,
  AppShellAsideConfig,
};
