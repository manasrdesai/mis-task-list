import React, { createContext, useContext, useState, useEffect } from 'react';

export const themes = {
  dark: {
    name: 'dark',
    bg:          '#0b0f1a',
    bgCard:      '#111827',
    bgInput:     '#1a2235',
    bgHover:     '#1e2d45',
    border:      '#1e293b',
    borderLight: '#263248',
    text:        '#f1f5f9',
    textMuted:   '#64748b',
    textSub:     '#94a3b8',
    accent:      '#3b82f6',
    accentHover: '#2563eb',
    accentGlow:  'rgba(59,130,246,0.15)',
    success:     '#10b981',
    warning:     '#f59e0b',
    danger:      '#ef4444',
    purple:      '#8b5cf6',
    orange:      '#f97316',
    cyan:        '#06b6d4',
    chartColors: ['#3b82f6','#10b981','#f59e0b','#8b5cf6','#ef4444','#06b6d4','#f97316','#ec4899'],
  },
  light: {
    name: 'light',
    bg:          '#f8fafc',
    bgCard:      '#ffffff',
    bgInput:     '#f1f5f9',
    bgHover:     '#e2e8f0',
    border:      '#e2e8f0',
    borderLight: '#cbd5e1',
    text:        '#0f172a',
    textMuted:   '#94a3b8',
    textSub:     '#64748b',
    accent:      '#2563eb',
    accentHover: '#1d4ed8',
    accentGlow:  'rgba(37,99,235,0.10)',
    success:     '#059669',
    warning:     '#d97706',
    danger:      '#dc2626',
    purple:      '#7c3aed',
    orange:      '#ea580c',
    cyan:        '#0891b2',
    chartColors: ['#2563eb','#059669','#d97706','#7c3aed','#dc2626','#0891b2','#ea580c','#db2777'],
  },
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [themeName, setThemeName] = useState(() => localStorage.getItem('mis-theme') || 'dark');
  const theme = themes[themeName];

  useEffect(() => {
    localStorage.setItem('mis-theme', themeName);
    document.body.style.backgroundColor = theme.bg;
    document.body.style.color = theme.text;
  }, [themeName, theme]);

  const toggle = () => setThemeName(t => t === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ theme, themeName, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
