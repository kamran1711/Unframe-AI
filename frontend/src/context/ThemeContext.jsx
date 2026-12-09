import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // Read saved theme from localStorage ('app_theme' or legacy 'editor_theme')
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem('app_theme') || localStorage.getItem('editor_theme');
      if (saved === 'light' || saved === 'dark') return saved;
      // Default to dark theme for professional studio look
      return 'dark';
    } catch {
      return 'dark';
    }
  });

  const isLight = theme === 'light';

  const setTheme = (newTheme) => {
    const val = newTheme === 'light' ? 'light' : 'dark';
    setThemeState(val);
    try {
      localStorage.setItem('app_theme', val);
      localStorage.setItem('editor_theme', val);
    } catch (e) {
      console.warn("Could not save theme to localStorage:", e);
    }
  };

  const toggleTheme = () => {
    setTheme(isLight ? 'dark' : 'light');
  };

  // Sync document root class & data attributes
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    if (isLight) {
      root.classList.remove('dark');
      root.classList.add('light');
      body?.classList.remove('dark');
      body?.classList.add('light');
      root.setAttribute('data-theme', 'light');
      root.style.colorScheme = 'light';
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
      body?.classList.remove('light');
      body?.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.style.colorScheme = 'dark';
    }
  }, [theme, isLight]);

  // Sync with storage events across tabs or windows
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'app_theme' || e.key === 'editor_theme') {
        if (e.newValue === 'light' || e.newValue === 'dark') {
          setThemeState(e.newValue);
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, isLight, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    // Graceful fallback if called outside provider
    return {
      theme: 'dark',
      isLight: false,
      setTheme: () => {},
      toggleTheme: () => {}
    };
  }
  return context;
}
