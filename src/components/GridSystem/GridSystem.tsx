import React, { createContext, useContext } from "react";
import { useBreakpoints } from "../../hooks";
import { cn } from "../../utils/cn";

export type ScreenClass = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export const GridContext = createContext<ScreenClass>("lg");

export const GridProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { current } = useBreakpoints();
  return <GridContext.Provider value={current}>{children}</GridContext.Provider>;
};

export function useScreenClass(): ScreenClass {
  return useContext(GridContext);
}

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  fluid?: boolean;
}

export const Container: React.FC<ContainerProps> = ({ fluid = false, className, children, ...rest }) => (
  <div
    className={cn("mx-auto w-full px-4 sm:px-6", !fluid && "max-w-7xl", className)}
    {...rest}
  >
    {children}
  </div>
);

export interface RowProps extends React.HTMLAttributes<HTMLDivElement> {
  gutter?: number | string;
}

export const Row: React.FC<RowProps> = ({ gutter = "1rem", style, className, children, ...rest }) => (
  <div
    className={cn("grid grid-cols-12", className)}
    style={{ gap: typeof gutter === "number" ? `${gutter}px` : gutter, ...style }}
    {...rest}
  >
    {children}
  </div>
);

const colSpanClasses: Record<number, string> = {
  1: "col-span-1", 2: "col-span-2", 3: "col-span-3", 4: "col-span-4",
  5: "col-span-5", 6: "col-span-6", 7: "col-span-7", 8: "col-span-8",
  9: "col-span-9", 10: "col-span-10", 11: "col-span-11", 12: "col-span-12",
};
const smSpanClasses: Record<number, string> = {
  1: "sm:col-span-1", 2: "sm:col-span-2", 3: "sm:col-span-3", 4: "sm:col-span-4",
  5: "sm:col-span-5", 6: "sm:col-span-6", 7: "sm:col-span-7", 8: "sm:col-span-8",
  9: "sm:col-span-9", 10: "sm:col-span-10", 11: "sm:col-span-11", 12: "sm:col-span-12",
};
const mdSpanClasses: Record<number, string> = {
  1: "md:col-span-1", 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4",
  5: "md:col-span-5", 6: "md:col-span-6", 7: "md:col-span-7", 8: "md:col-span-8",
  9: "md:col-span-9", 10: "md:col-span-10", 11: "md:col-span-11", 12: "md:col-span-12",
};
const lgSpanClasses: Record<number, string> = {
  1: "lg:col-span-1", 2: "lg:col-span-2", 3: "lg:col-span-3", 4: "lg:col-span-4",
  5: "lg:col-span-5", 6: "lg:col-span-6", 7: "lg:col-span-7", 8: "lg:col-span-8",
  9: "lg:col-span-9", 10: "lg:col-span-10", 11: "lg:col-span-11", 12: "lg:col-span-12",
};

export interface ColProps extends React.HTMLAttributes<HTMLDivElement> {
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
}

export const Col: React.FC<ColProps> = ({ xs = 12, sm, md, lg, className, children, ...rest }) => (
  <div
    className={cn(
      colSpanClasses[Math.max(1, Math.min(12, xs))],
      sm && smSpanClasses[Math.max(1, Math.min(12, sm))],
      md && mdSpanClasses[Math.max(1, Math.min(12, md))],
      lg && lgSpanClasses[Math.max(1, Math.min(12, lg))],
      className
    )}
    {...rest}
  >
    {children}
  </div>
);

export interface VisibilityProps {
  xs?: boolean;
  sm?: boolean;
  md?: boolean;
  lg?: boolean;
  xl?: boolean;
  children: React.ReactNode;
}

export const Hidden: React.FC<VisibilityProps> = ({ xs, sm, md, lg, xl, children }) => {
  const { current } = useBreakpoints();
  if ((xs && current === "xs") || (sm && current === "sm") || (md && current === "md") || (lg && current === "lg") || (xl && (current === "xl" || current === "2xl"))) {
    return null;
  }
  return <>{children}</>;
};

export const Visible: React.FC<VisibilityProps> = ({ xs, sm, md, lg, xl, children }) => {
  const { current } = useBreakpoints();
  const match =
    (xs && current === "xs") ||
    (sm && current === "sm") ||
    (md && current === "md") ||
    (lg && current === "lg") ||
    (xl && (current === "xl" || current === "2xl"));
  return match ? <>{children}</> : null;
};
