// src/context/ThemeContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { lightTheme, darkTheme, applyThemeToRoot } from '../theme/theme';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [themeName, setThemeName] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;

    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    // 1. Determine which theme object to use
    const activeTheme = themeName === 'dark' ? darkTheme : lightTheme;

    // 2. Inject CSS variables into the root
    applyThemeToRoot(activeTheme);

    // 3. Save preference and update DOM attributes
    localStorage.setItem('theme', themeName);
    document.documentElement.setAttribute('data-theme', themeName);
    document.body.style.colorScheme = themeName;

  }, [themeName]);

  const toggleTheme = () => {
    setThemeName((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme: themeName, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};