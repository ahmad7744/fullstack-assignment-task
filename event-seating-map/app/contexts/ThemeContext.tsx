'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
  heatMapEnabled: boolean;
  toggleHeatMap: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const [heatMapEnabled, setHeatMapEnabled] = useState(false);

  // 🔹 Load persisted settings
  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as Theme | null;
    const storedHeatMap = localStorage.getItem('heatMapEnabled');

    if (storedTheme) setThemeState(storedTheme);
    if (storedHeatMap) setHeatMapEnabled(storedHeatMap === 'true');
  }, []);

  // 🔹 Apply theme to DOM
  useEffect(() => {
    const getResolvedTheme = () => {
      if (theme === 'system') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
      }
      return theme;
    };

    const resolved = getResolvedTheme();
    setResolvedTheme(resolved);

    document.documentElement.classList.toggle('dark', resolved === 'dark');

    // Listen to system changes only if theme === system
    if (theme === 'system') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => {
        const updated = getResolvedTheme();
        setResolvedTheme(updated);
        document.documentElement.classList.toggle('dark', updated === 'dark');
      };
      media.addEventListener('change', handler);
      return () => media.removeEventListener('change', handler);
    }
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const toggleHeatMap = () => {
    setHeatMapEnabled(prev => {
      const next = !prev;
      localStorage.setItem('heatMapEnabled', String(next));
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{ theme, resolvedTheme, setTheme, heatMapEnabled, toggleHeatMap }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
