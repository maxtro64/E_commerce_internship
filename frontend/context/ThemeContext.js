'use client'

import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'

// Convert camelCase to kebab-case for CSS custom property names
const toKebabCase = (str) =>
  str.replace(/([A-Z])/g, (match) => `-${match.toLowerCase()}`)

// Base theme configurations aligned with globals.css :root / .light values
const themes = {
  dark: {
    background: '0 0% 3%',
    foreground: '0 0% 98%',
    surface: '0 0% 7%',
    card: '0 0% 9%',
    cardForeground: '0 0% 98%',
    popover: '0 0% 9%',
    popoverForeground: '0 0% 98%',
    muted: '0 0% 14%',
    mutedForeground: '0 0% 63%',
    border: '0 0% 14%',
    input: '0 0% 14%',
    primary: '243 75% 59%',
    primaryForeground: '0 0% 98%',
    secondary: '0 0% 11%',
    secondaryForeground: '0 0% 98%',
    accent: '243 75% 59%',
    accentForeground: '0 0% 98%',
    destructive: '0 62% 50%',
    destructiveForeground: '0 0% 98%',
    ring: '243 75% 59%',
    radius: '0.75rem',
  },
  light: {
    background: '210 20% 98%',
    foreground: '222 84% 5%',
    surface: '0 0% 100%',
    card: '0 0% 100%',
    cardForeground: '222 84% 5%',
    popover: '0 0% 100%',
    popoverForeground: '222 84% 5%',
    muted: '210 40% 96%',
    mutedForeground: '215 16% 47%',
    border: '214 32% 91%',
    input: '214 32% 91%',
    primary: '243 75% 59%',
    primaryForeground: '0 0% 98%',
    secondary: '210 40% 96%',
    secondaryForeground: '222 47% 11%',
    accent: '243 75% 59%',
    accentForeground: '0 0% 98%',
    destructive: '0 62% 50%',
    destructiveForeground: '0 0% 98%',
    ring: '243 75% 59%',
    radius: '0.75rem',
  },
}

// Accent color overrides
const accentThemes = {
  indigo: {
    primary: '243 75% 59%',
    primaryForeground: '0 0% 98%',
    accent: '243 75% 59%',
    accentForeground: '0 0% 98%',
    ring: '243 75% 59%',
  },
  blue: {
    primary: '217 91% 60%',
    primaryForeground: '0 0% 98%',
    accent: '217 91% 60%',
    accentForeground: '0 0% 98%',
    ring: '217 91% 60%',
  },
  emerald: {
    primary: '160 84% 39%',
    primaryForeground: '0 0% 98%',
    accent: '160 84% 39%',
    accentForeground: '0 0% 98%',
    ring: '160 84% 39%',
  },
  rose: {
    primary: '350 89% 60%',
    primaryForeground: '0 0% 98%',
    accent: '350 89% 60%',
    accentForeground: '0 0% 98%',
    ring: '350 89% 60%',
  },
}

// Shadow presets
const shadowPresets = {
  dark: {
    '--shadow-sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    '--shadow': '0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3)',
    '--shadow-md': '0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.4)',
    '--shadow-lg': '0 20px 25px -5px rgb(0 0 0 / 0.5), 0 8px 10px -6px rgb(0 0 0 / 0.5)',
    '--shadow-xl': '0 25px 50px -12px rgb(0 0 0 / 0.6)',
  },
  light: {
    '--shadow-sm': '0 1px 2px 0 rgb(0 0 0 / 0.04)',
    '--shadow': '0 4px 6px -1px rgb(0 0 0 / 0.06), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
    '--shadow-md': '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
    '--shadow-lg': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.05)',
    '--shadow-xl': '0 25px 50px -12px rgb(0 0 0 / 0.15)',
  },
}

const ThemeContext = createContext({
  theme: 'system',
  resolvedTheme: 'dark',
  accent: 'indigo',
  setTheme: () => {},
  setAccent: () => {},
  toggleTheme: () => {},
})

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('system')
  const [accent, setAccentState] = useState('indigo')
  const [resolvedTheme, setResolvedTheme] = useState('dark')
  const [mounted, setMounted] = useState(false)

  // Resolve 'system' theme to 'dark' or 'light'
  const getSystemTheme = useCallback(() => {
    if (typeof window === 'undefined') return 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }, [])

  // Apply full theme configuration to DOM
  const applyTheme = useCallback((targetTheme, targetAccent) => {
    const root = document.documentElement
    const actualTheme = targetTheme === 'system' ? getSystemTheme() : targetTheme
    
    setResolvedTheme(actualTheme)
    
    const baseConfig = themes[actualTheme] || themes.dark
    const accentConfig = accentThemes[targetAccent] || accentThemes.indigo
    const shadowConfig = shadowPresets[actualTheme] || shadowPresets.dark

    // Set CSS variables for theme
    Object.entries(baseConfig).forEach(([key, value]) => {
      root.style.setProperty(`--${toKebabCase(key)}`, value)
    })

    // Override with accent colors
    Object.entries(accentConfig).forEach(([key, value]) => {
      root.style.setProperty(`--${toKebabCase(key)}`, value)
    })

    // Apply shadow presets
    Object.entries(shadowConfig).forEach(([prop, value]) => {
      root.style.setProperty(prop, value)
    })

    // Update classes on <html>
    root.classList.remove('dark', 'light')
    root.classList.add(actualTheme)

    // Update accent class
    Object.keys(accentThemes).forEach(a => root.classList.remove(`theme-${a}`))
    root.classList.add(`theme-${targetAccent}`)
  }, [getSystemTheme])

  // Initialization
  useEffect(() => {
    const savedTheme = localStorage.getItem('electromart-theme') || 'system'
    const savedAccent = localStorage.getItem('electromart-accent') || 'indigo'
    
    setThemeState(savedTheme)
    setAccentState(savedAccent)
    setMounted(true)

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      if (localStorage.getItem('electromart-theme') === 'system' || !localStorage.getItem('electromart-theme')) {
        applyTheme('system', savedAccent)
      }
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [applyTheme])

  // React to state changes
  useEffect(() => {
    if (mounted) {
      applyTheme(theme, accent)
    }
  }, [theme, accent, mounted, applyTheme])

  const setTheme = useCallback((newTheme) => {
    setThemeState(newTheme)
    localStorage.setItem('electromart-theme', newTheme)
  }, [])

  const setAccent = useCallback((newAccent) => {
    setAccentState(newAccent)
    localStorage.setItem('electromart-accent', newAccent)
  }, [])

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
  }, [theme, setTheme])

  const value = useMemo(() => ({
    theme,
    resolvedTheme,
    accent,
    setTheme,
    setAccent,
    toggleTheme,
    mounted
  }), [theme, resolvedTheme, accent, setTheme, setAccent, toggleTheme, mounted])

  // Prevent hydration mismatch by not rendering children until mounted
  // or use a more robust strategy if needed. For now, matching existing pattern.
  if (!mounted) {
    return null
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export { themes, accentThemes }
