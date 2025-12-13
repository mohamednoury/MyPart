'use client';

import { useEffect, useState } from 'react';

const getInitialTheme = (): boolean => {
  if (typeof window === 'undefined') return false;
  const stored = localStorage.getItem('theme');
  if (stored) return stored === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const updateTheme = (dark: boolean) => {
  const html = document.documentElement;
  if (dark) {
    html.classList.add('dark');
    html.style.colorScheme = 'dark';
    localStorage.setItem('theme', 'dark');
  } else {
    html.classList.remove('dark');
    html.style.colorScheme = 'light';
    localStorage.setItem('theme', 'light');
  }
};

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState<boolean | null>(null);

  // Initialize theme on mount - this runs on client side only
  useEffect(() => {
    // First, apply theme immediately to avoid flash
    const initialTheme = getInitialTheme();
    updateTheme(initialTheme);

    // Then update state
    const timeoutId = setTimeout(() => {
      setIsDark(initialTheme);
    }, 0);

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem('theme')) {
        updateTheme(e.matches);
        setIsDark(e.matches);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      clearTimeout(timeoutId);
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  // Update theme whenever isDark changes
  useEffect(() => {
    if (isDark !== null) {
      updateTheme(isDark);
    }
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(prev => (prev === null ? true : !prev));
  };

  // Prevent hydration mismatch
  if (isDark === null) {
    return <>{children}</>;
  }

  return (
    <>
      {children}
      {/* Theme Toggle Button */}
      <button
        onClick={toggleTheme}
        className="fixed bottom-6 right-6 z-40 p-3 rounded-full bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-600 text-white shadow-lg transition-colors duration-200"
        aria-label="Toggle theme"
        title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {isDark ? (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 3.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM2 10a8 8 0 1116 0 8 8 0 01-16 0z" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
          </svg>
        )}
      </button>
    </>
  );
}
