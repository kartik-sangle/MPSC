import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Language } from '../types';

interface ThemeContextValue {
  darkMode: boolean;
  toggleDarkMode: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('mpsc_theme');
    return saved === 'dark';
  });

  // Default to Marathi (mr) unless the user explicitly toggled to English (en)
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('mpsc_lang');
    return saved === 'en' ? 'en' : 'mr';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('mpsc_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('mpsc_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.setAttribute('translate', 'no');
    root.classList.add('notranslate');
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('mpsc_lang', lang);
  };

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const toggleLanguage = () => setLanguage(language === 'mr' ? 'en' : 'mr');

  return (
    <ThemeContext.Provider
      value={{ darkMode, toggleDarkMode, language, setLanguage, toggleLanguage }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
