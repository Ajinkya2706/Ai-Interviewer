'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

const getSystemTheme = () => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('system');
  const [resolvedTheme, setResolvedTheme] = useState(getSystemTheme());

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    if (saved) setTheme(saved);
  }, []);

  useEffect(() => {
    const updateTheme = () => {
      let t = theme;
      if (theme === 'system') t = getSystemTheme();
      setResolvedTheme(t);
      if (typeof window !== 'undefined') {
        document.body.classList.remove('light', 'dark');
        document.body.classList.add(t);
      }
    };
    updateTheme();
    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => updateTheme();
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [theme]);

  const handleThemeChange = (t) => {
    setTheme(t);
    localStorage.setItem('theme', t);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme: handleThemeChange, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export const ThemeToggle = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  return (
    <div className="relative inline-block text-left z-50">
      <button
        className="flex items-center gap-2 px-3 py-2 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] shadow hover:shadow-lg transition"
        aria-haspopup="true"
        aria-expanded="false"
      >
        {resolvedTheme === 'dark' ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" /></svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" /><path d="M12 1v2m0 18v2m11-11h-2M3 12H1m16.95 6.95l-1.41-1.41M6.05 6.05L4.64 4.64m12.02 0l-1.41 1.41M6.05 17.95l-1.41 1.41" /></svg>
        )}
        <span className="text-sm font-medium capitalize">{theme === 'system' ? 'System' : resolvedTheme.charAt(0).toUpperCase() + resolvedTheme.slice(1)}</span>
        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 9l-7 7-7-7" /></svg>
      </button>
      <div className="absolute right-0 mt-2 w-36 rounded-md shadow-lg bg-[var(--card-bg)] border border-[var(--card-border)] ring-1 ring-black ring-opacity-5 focus:outline-none">
        <div className="py-1">
          <button onClick={() => setTheme('system')} className={`w-full text-left px-4 py-2 text-sm ${theme === 'system' ? 'font-bold text-[var(--accent)]' : ''}`}>System Default</button>
          <button onClick={() => setTheme('light')} className={`w-full text-left px-4 py-2 text-sm ${theme === 'light' ? 'font-bold text-[var(--accent)]' : ''}`}>Light</button>
          <button onClick={() => setTheme('dark')} className={`w-full text-left px-4 py-2 text-sm ${theme === 'dark' ? 'font-bold text-[var(--accent)]' : ''}`}>Dark</button>
        </div>
      </div>
    </div>
  );
}; 