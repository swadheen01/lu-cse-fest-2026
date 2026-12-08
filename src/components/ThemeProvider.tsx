'use client';

import React, { createContext, useCallback, useContext, useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'dark',
  toggleTheme: () => {},
  setTheme: () => {},
});

/** Writes the theme onto <html> (class + data-theme) and the color-scheme meta. */
function applyTheme(t: Theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', t);
  root.classList.toggle('light', t === 'light');
  root.classList.toggle('dark', t !== 'light');
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', t);
}

// The inline script in layout.tsx puts the saved theme on <html> before first paint,
// so <html data-theme> is the single source of truth; React just subscribes to it.
const readTheme = (): Theme => (document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
const subscribe = (onChange: () => void) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => mo.disconnect();
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Server render (and hydration) assume dark — the festival default
  const theme = useSyncExternalStore(subscribe, readTheme, () => 'dark' as Theme);

  const setTheme = useCallback((t: Theme) => {
    try {
      localStorage.setItem('lu-theme', t);
    } catch {}
    applyTheme(t);
  }, []);

  const toggleTheme = useCallback(() => setTheme(readTheme() === 'dark' ? 'light' : 'dark'), [setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
