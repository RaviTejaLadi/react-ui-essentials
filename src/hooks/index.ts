import { useEffect, useState } from "react";

export interface BreakpointsState {
  width: number;
  isXs: boolean;
  isSm: boolean;
  isMd: boolean;
  isLg: boolean;
  isXl: boolean;
  is2xl: boolean;
  current: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
}

function getBreakpoints(width: number): BreakpointsState {
  const isXs = width < 640;
  const isSm = width >= 640 && width < 768;
  const isMd = width >= 768 && width < 1024;
  const isLg = width >= 1024 && width < 1280;
  const isXl = width >= 1280 && width < 1536;
  const is2xl = width >= 1536;
  const current = is2xl ? "2xl" : isXl ? "xl" : isLg ? "lg" : isMd ? "md" : isSm ? "sm" : "xs";
  return { width, isXs, isSm, isMd, isLg, isXl, is2xl, current };
}

export function useBreakpoints(): BreakpointsState {
  const [state, setState] = useState<BreakpointsState>(() =>
    getBreakpoints(typeof window !== "undefined" ? window.innerWidth : 1280)
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => setState(getBreakpoints(window.innerWidth));
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return state;
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value: T | ((prev: T) => T)) => {
    setStoredValue((prev) => {
      const next = value instanceof Function ? value(prev) : value;
      try {
        if (typeof window !== "undefined") {
          window.localStorage.setItem(key, JSON.stringify(next));
        }
      } catch {
        // Ignore storage write errors (private browsing / quota)
      }
      return next;
    });
  };

  return [storedValue, setValue];
}

export function usePortal(id = "rue-portal-root"): HTMLElement | null {
  const [container, setContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    let existing = document.getElementById(id);
    let created = false;
    if (!existing) {
      existing = document.createElement("div");
      existing.id = id;
      document.body.appendChild(existing);
      created = true;
    }
    setContainer(existing);
    return () => {
      if (created && existing && existing.childNodes.length === 0) {
        existing.remove();
      }
    };
  }, [id]);

  return container;
}

export function useDynamicVariantsChange<T extends string>(
  variants: readonly T[],
  intervalMs = 2500
): T {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (variants.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % variants.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [variants, intervalMs]);

  return variants[index] ?? variants[0];
}

export function useFilteredContent<T>(
  items: T[],
  query: string,
  selector: (item: T) => string
): T[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return items;
  return items.filter((item) => selector(item).toLowerCase().includes(normalized));
}

export { useMergedRef } from "./useMergedRef";
export { useStableId } from "./useStableId";
export { useFilteredContent as UseFilteredContent };
