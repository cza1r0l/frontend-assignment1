import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';
interface ThemeValue {
  theme: Theme;
  toggle: () => void;
  chart: ChartPalette;
}
export interface ChartPalette {
  a: string;
  b: string;
  c: string;
  grid: string;
  text: string;
}

const PALETTES: Record<Theme, ChartPalette> = {
  light: { a: '#6366f1', b: '#f59e0b', c: '#10b981', grid: '#e5e7eb', text: '#475569' },
  dark: { a: '#818cf8', b: '#fbbf24', c: '#34d399', grid: '#334155', text: '#cbd5e1' },
};

const ThemeContext = createContext<ThemeValue | null>(null);

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem('ffd.theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Context API is used here (and only here) for a purely presentational, cross-cutting concern:
 * it is not server data, needs no async handling and would only add noise to the Redux store.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('ffd.theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), []);
  const value = useMemo(() => ({ theme, toggle, chart: PALETTES[theme] }), [theme, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
