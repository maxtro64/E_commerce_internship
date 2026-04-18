'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Search,
  ShoppingCart,
  User,
  Menu,
  X,
  LogOut,
  Package,
  Heart,
  Settings,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCart } from '@/hooks/useCart'
import { useAuth } from '@/context/AuthContext'
import { LayoutDashboard } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import ThemeSwitcher from './ThemeSwitcher'

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const pathname = usePathname()
  const { items, openCart } = useCart()
  const { user, role, isAdmin, isAuthenticated, logout } = useAuth()
  const profileRef = useRef(null)

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'Products' },
    { href: '/about', label: 'About' },
    { href: '/contact', label: 'Contact' },
  ]

  const handleLogout = async () => {
    setIsProfileOpen(false)
    await logout()
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`
    }
  }

  return (
    <header
      className={`
        fixed top-0 left-0 right-0 z-50 
        transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
        ${isScrolled 
          ? 'bg-background/80 backdrop-blur-2xl border-b border-border/50 shadow-sm' 
          : 'bg-transparent'
        }
        theme-transition
      `}
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-[4.5rem]">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center group-hover:scale-[1.03] transition-transform duration-500 ease-out shadow-lg">
                <Sparkles className="w-5 h-5 text-white" fill="currentColor" />
              </div>
            </div>
            <span className="text-[20px] font-semibold tracking-tight text-foreground">ElectroMart</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-9">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-[13px] tracking-wide uppercase transition-colors duration-300 ${
                  pathname === link.href
                    ? 'text-foreground font-semibold'
                    : 'text-muted-foreground font-medium hover:text-foreground'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Theme Switcher */}
            <ThemeSwitcher variant="icon" />

            {/* Search */}
            <div className="relative flex items-center">
              {isSearchOpen ? (
                <form onSubmit={handleSearch} className="absolute right-0 w-[280px] origin-right animate-scale-in">
                  <div className="relative flex items-center">
                    <Search className="w-4 h-4 absolute left-3 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search products..."
                      className="w-full pl-10 pr-10 h-10 bg-card border-border focus:border-primary focus:ring-primary/20 rounded-full transition-all"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      autoFocus
                      onBlur={() => setTimeout(() => setIsSearchOpen(false), 200)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 rounded-full h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-card"
                      onClick={() => setIsSearchOpen(false)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </form>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
                  onClick={() => setIsSearchOpen(true)}
                >
                  <Search className="w-5 h-5" />
                </Button>
              )}
            </div>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
              onClick={openCart}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute top-0 right-0 w-[18px] h-[18px] rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold shadow-lg">
                  {cartItemCount > 9 ? '9+' : cartItemCount}
                </span>
              )}
            </Button>

            {/* Profile / Auth */}
            {isAuthenticated ? (
              <div className="relative ml-2" ref={profileRef}>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`rounded-full hover:bg-card transition-colors ${isProfileOpen ? 'bg-primary/10' : ''}`}
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-accent p-[2px] shadow-sm">
                    {user?.image ? (
                      <img
                        src={user.image}
                        alt={user.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-card flex items-center justify-center">
                        <User className="w-4 h-4 text-foreground" />
                      </div>
                    )}
                  </div>
                </Button>

                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      className="absolute right-0 top-full mt-2.5 w-64 bg-card/95 backdrop-blur-2xl border border-border rounded-2xl shadow-[var(--shadow-xl)] overflow-hidden origin-top-right"
                    >
                      <div className="p-4 border-b border-border bg-muted/30">
                        <p className="text-[15px] font-medium text-foreground truncate">{user?.name}</p>
                        <p className="text-sm text-muted-foreground truncate mt-0.5">{user?.email}</p>
                        {isAdmin && (
                          <span className="inline-block mt-2 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase rounded-full border bg-blue-500/20 text-blue-500 border-blue-500/30">
                            {role}
                          </span>
                        )}
                      </div>
                      <div className="p-2 flex flex-col gap-1 text-[14px]">
                        {isAdmin && (
                          <Link
                            href="/admin"
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors text-blue-500 hover:bg-blue-500/10"
                            onClick={() => setIsProfileOpen(false)}
                          >
                            <LayoutDashboard className="w-[18px] h-[18px]" />
                            Admin Dashboard
                          </Link>
                        )}
                        <Link
                          href="/dashboard"
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors text-muted-foreground hover:text-foreground hover:bg-card"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Package className="w-[18px] h-[18px]" />
                          My Orders
                        </Link>
                        <Link
                          href="/dashboard/profile"
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors text-muted-foreground hover:text-foreground hover:bg-card"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <User className="w-[18px] h-[18px]" />
                          Profile
                        </Link>
                        <Link
                          href="/dashboard/wishlist"
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors text-muted-foreground hover:text-foreground hover:bg-card"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Heart className="w-[18px] h-[18px]" />
                          Wishlist
                        </Link>
                        <Link
                          href="/dashboard/settings"
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-colors text-muted-foreground hover:text-foreground hover:bg-card"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Settings className="w-[18px] h-[18px]" />
                          Settings
                        </Link>
                      </div>
                      <div className="p-2 border-t border-border mt-1">
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[14px] font-medium transition-colors text-red-400 hover:text-red-500 hover:bg-red-500/10"
                        >
                          <LogOut className="w-[18px] h-[18px]" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Button
                size="sm"
                className="hidden md:flex ml-2 h-9 px-4 rounded-full font-medium transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                asChild
              >
                <Link href="/auth/signin">Sign In</Link>
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden rounded-full text-muted-foreground hover:text-foreground hover:bg-card"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:hidden py-5 border-t border-border overflow-hidden"
            >
              <form onSubmit={handleSearch} className="mb-5 px-1">
                <Input
                  type="search"
                  placeholder="Search products..."
                  className="w-full bg-card border-border text-foreground rounded-xl h-12"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>
              <nav className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-4 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                      pathname === link.href
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-card'
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
                {isAuthenticated && isAdmin && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium transition-colors text-blue-500 bg-blue-500/10 hover:bg-blue-500/20 mt-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <LayoutDashboard className="w-[18px] h-[18px]" />
                    Admin Dashboard
                  </Link>
                )}
                {!isAuthenticated && (
                  <Link
                    href="/auth/signin"
                    className="mt-4"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
<Button className="w-full h-12 rounded-xl text-[15px] font-semibold btn-hover-lift">Sign In</Button>
                  </Link>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

export default Header
