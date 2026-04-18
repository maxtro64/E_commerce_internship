'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon, Monitor, Palette, Check, ChevronDown } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'

const themeOptions = [
  {
    id: 'system',
    name: 'System',
    description: 'Follow device mood',
    icon: Monitor,
    colors: ['#f8fafc', '#0f172a'],
  },
  {
    id: 'dark',
    name: 'Dark',
    description: 'Perfect for night',
    icon: Moon,
    colors: ['#030303', '#111111', '#1a1a1a'],
  },
  {
    id: 'light',
    name: 'Light',
    description: 'Crisp and elegant',
    icon: Sun,
    colors: ['#ffffff', '#f8fafc', '#f1f5f9'],
  },
]

const accentOptions = [
  {
    id: 'indigo',
    name: 'Indigo',
    color: '#6366f1',
    gradient: 'from-indigo-500 to-indigo-600',
  },
  {
    id: 'blue',
    name: 'Blue',
    color: '#3b82f6',
    gradient: 'from-blue-500 to-blue-600',
  },
  {
    id: 'emerald',
    name: 'Emerald',
    color: '#10b981',
    gradient: 'from-emerald-500 to-emerald-600',
  },
  {
    id: 'rose',
    name: 'Rose',
    color: '#f43f5e',
    gradient: 'from-rose-500 to-rose-600',
  },
]

const ThemeSwitcher = ({ variant = 'dropdown' }) => {
  const { theme, resolvedTheme, accent, setTheme, setAccent } = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('theme')
  const dropdownRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const CurrentIcon = theme === 'system' ? Monitor : (theme === 'dark' ? Moon : Sun)

  if (variant === 'icon') {
    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            relative p-2.5 rounded-xl transition-all duration-300
            ${isOpen 
              ? 'bg-primary/20 text-primary' 
              : 'text-muted-foreground hover:text-foreground hover:bg-card'
            }
          `}
          aria-label="Toggle theme"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={theme}
              initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.2 }}
            >
              <CurrentIcon className="w-5 h-5 transition-colors duration-300" />
            </motion.div>
          </AnimatePresence>
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 450, damping: 30 }}
              className="
                absolute right-0 top-full mt-3 z-[100]
                w-80 rounded-2xl overflow-hidden
                bg-card/95 backdrop-blur-2xl border border-border
                shadow-[0_20px_50px_rgba(0,0,0,0.3)]
              "
            >
              <ThemeDropdown
                theme={theme}
                accent={accent}
                setTheme={setTheme}
                setAccent={setAccent}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onClose={() => setIsOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="
          flex items-center gap-2.5 px-3.5 py-2 rounded-xl
          bg-card/50 backdrop-blur-md border border-border
          hover:border-primary/40 transition-all duration-300 shadow-sm
        "
      >
        <CurrentIcon className="w-4 h-4 text-primary" />
        <span className="text-[13px] font-medium tracking-tight">
          {theme === 'system' ? 'System' : (theme === 'dark' ? 'Dark' : 'Light')}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 450, damping: 30 }}
            className="
              absolute right-0 top-full mt-3 z-[100]
              w-80 rounded-2xl overflow-hidden
              bg-card/95 backdrop-blur-2xl border border-border
              shadow-[0_20px_50px_rgba(0,0,0,0.3)]
            "
          >
            <ThemeDropdown
              theme={theme}
              accent={accent}
              setTheme={setTheme}
              setAccent={setAccent}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onClose={() => setIsOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const ThemeDropdown = ({ 
  theme, 
  accent, 
  setTheme, 
  setAccent, 
  activeTab, 
  setActiveTab, 
  onClose 
}) => {
  return (
    <div className="flex flex-col">
      {/* Premium Tab Swticher */}
      <div className="flex p-1.5 gap-1 bg-muted/30 border-b border-border">
        {[
          { id: 'theme', label: 'Theme', icon: Monitor },
          { id: 'accent', label: 'Color', icon: Palette }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold
              transition-all duration-300
              ${activeTab === tab.id 
                ? 'bg-card text-primary shadow-sm border border-border/50' 
                : 'text-muted-foreground hover:text-foreground'
              }
            `}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Area */}
      <div className="p-3.5 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'theme' ? (
            <motion.div 
              key="theme-tab"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              className="space-y-1.5"
            >
              {themeOptions.map((option) => {
                const Icon = option.icon
                const isActive = theme === option.id
                return (
                  <button
                    key={option.id}
                    onClick={() => {
                      setTheme(option.id)
                      onClose()
                    }}
                    className={`
                      w-full flex items-center gap-3.5 p-2.5 rounded-xl
                      transition-all duration-300 group
                      ${isActive 
                        ? 'bg-primary/5 border border-primary/20' 
                        : 'hover:bg-muted/40 border border-transparent'
                      }
                    `}
                  >
                    {/* Theme preview icon */}
                    <div className={`
                      w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 relative overflow-hidden
                      ${isActive ? 'bg-primary text-white shadow-glow' : 'bg-muted text-muted-foreground group-hover:text-foreground group-hover:bg-muted/60'}
                      transition-all duration-300
                    `}>
                      {/* Sub-color indicators */}
                      <div className="absolute inset-0 flex">
                         {option.colors.map((c, i) => (
                           <div key={i} className="flex-1 h-full opacity-20" style={{ backgroundColor: c }} />
                         ))}
                      </div>
                      <Icon className="w-5 h-5 relative z-10" />
                    </div>

                    {/* Text content */}
                    <div className="flex-1 text-left">
                      <p className={`text-[13.5px] font-semibold ${isActive ? 'text-primary' : 'text-foreground'}`}>
                        {option.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground leading-tight">
                        {option.description}
                      </p>
                    </div>

                    {/* Check indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="theme-check"
                        className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/20"
                      >
                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                      </motion.div>
                    )}
                  </button>
                )
              })}
            </motion.div>
          ) : (
            <motion.div 
              key="accent-tab"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="space-y-4 py-2"
            >
              <div className="grid grid-cols-4 gap-3 px-1">
                {accentOptions.map((option) => {
                  const isActive = accent === option.id
                  return (
                    <button
                      key={option.id}
                      onClick={() => {
                        setAccent(option.id)
                        onClose()
                      }}
                      className="flex flex-col items-center gap-2 group relative"
                    >
                      <div 
                        className={`
                          w-12 h-12 rounded-full border-2 transition-all duration-300 flex items-center justify-center
                          ${isActive 
                            ? 'scale-105 shadow-glow ring-4 ring-primary/10' 
                            : 'border-transparent hover:scale-110 hover:shadow-md'
                          }
                        `}
                        style={{ 
                          backgroundColor: option.color,
                          borderColor: isActive ? 'white' : 'transparent',
                          boxShadow: isActive ? `0 0 20px ${option.color}44` : 'none'
                        }}
                      >
                        {isActive && (
                          <Check className="w-6 h-6 text-white drop-shadow-md" strokeWidth={3} />
                        )}
                      </div>
                      <span className={`text-[11px] font-bold tracking-tight transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`}>
                        {option.name}
                      </span>
                    </button>
                  )
                })}
              </div>
              
              <div className="mt-4 p-3 rounded-xl bg-primary/5 border border-primary/10">
                <p className="text-[10px] text-primary/70 font-bold uppercase tracking-widest text-center mb-1">
                  Active Palette
                </p>
                <div className="flex items-center justify-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-primary" />
                  <span className="text-sm font-bold text-foreground capitalize">
                    {accent} Edition
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Premium Footer */}
      <div className="px-4 py-3 bg-muted/10 border-t border-border mt-auto">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-bold text-center">
          Persisted Preferences
        </p>
      </div>
    </div>
  )
}

export default ThemeSwitcher
