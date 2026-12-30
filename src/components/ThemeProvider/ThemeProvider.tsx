import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ThemeMode } from "../../types/common";

export interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: "light" | "dark";
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: "system",
  resolvedTheme: "light",
  setMode: () => {},
  toggleTheme: () => {},
});

const STORAGE_KEY = "color-scheme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

function readStoredMode(storageKey: string): ThemeMode {
  if (typeof window === "undefined") return "system";
  try {
    const val = window.localStorage.getItem(storageKey);
    if (val === "light" || val === "dark") return val;
  } catch {
    // Ignore storage read errors
  }
  return "system";
}

function applyThemeToDocument(mode: ThemeMode, resolved: "light" | "dark") {
  if (typeof document === "undefined") return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = mode === "system" ? "light dark" : mode;
  }
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.classList.toggle("dark", resolved === "dark");
  root.classList.toggle("light", resolved === "light");
  root.style.colorScheme = mode === "system" ? "light dark" : mode;
}

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultMode?: ThemeMode;
  storageKey?: string;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultMode = "system",
  storageKey = STORAGE_KEY,
}) => {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    const stored = readStoredMode(storageKey);
    return stored === "system" ? defaultMode : stored;
  });

  const [systemTheme, setSystemTheme] = useState<"light" | "dark">(() => getSystemTheme());

  const resolvedTheme: "light" | "dark" = mode === "system" ? systemTheme : mode;

  useEffect(() => {
    applyThemeToDocument(mode, resolvedTheme);
  }, [mode, resolvedTheme]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(DARK_QUERY);
    const onSystemChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    const onStorageChange = (event: StorageEvent) => {
      if (event.key === storageKey) {
        if (event.newValue === "light" || event.newValue === "dark") {
          setModeState(event.newValue);
        } else {
          setModeState("system");
        }
      }
    };
    mq.addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorageChange);
    return () => {
      mq.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorageChange);
    };
  }, [storageKey]);

  const setMode = useCallback(
    (next: ThemeMode) => {
      setModeState(next);
      try {
        if (next === "system") {
          window.localStorage.removeItem(storageKey);
        } else {
          window.localStorage.setItem(storageKey, next);
        }
      } catch {
        // Ignore storage write errors
      }
    },
    [storageKey]
  );

  // Follows Modern Web Guidance two-state toggle semantics:
  // flip against currently rendered theme, and remove stored value when returning to system preference.
  const toggleTheme = useCallback(() => {
    const target: "light" | "dark" = resolvedTheme === "dark" ? "light" : "dark";
    const currentSystem = getSystemTheme();
    if (target === currentSystem) {
      setMode("system");
    } else {
      setMode(target);
    }
  }, [resolvedTheme, setMode]);

  const value = useMemo(
    () => ({ mode, resolvedTheme, setMode, toggleTheme }),
    [mode, resolvedTheme, setMode, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);

// Backwards-compatible aliases
export const DarkModeProvider = ThemeProvider;
export const useDarkMode = useTheme;
