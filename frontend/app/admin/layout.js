'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  LogOut,
  BarChart3,
  Tag,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'

const adminNavItems = [
  { href: '/admin',            label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/admin/products',   label: 'Products',   icon: Package },
  { href: '/admin/orders',     label: 'Orders',     icon: ShoppingCart },
  { href: '/admin/users',      label: 'Users',      icon: Users },
  { href: '/admin/categories', label: 'Categories', icon: Tag },
  { href: '/admin/analytics',  label: 'Analytics',  icon: BarChart3 },
  { href: '/admin/settings',   label: 'Settings',   icon: Settings },
]

export default function AdminLayout({ children }) {
  const { user, logout, isAdmin, isLoading: authLoading } = useAuth()
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed]   = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background theme-transition">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background theme-transition">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            You don&apos;t have permission to access this page.
          </p>
          <Button asChild>
            <Link href="/">Go Home</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen w-full bg-background theme-transition">

      {/* ── Mobile top bar ── */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-card theme-transition">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <h2 className="text-base font-bold text-foreground">Admin Panel</h2>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground hover:bg-muted/50"
          onClick={() => setIsMobileOpen(true)}
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      {/* ── Mobile Sidebar Overlay ── */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMobileOpen(false)}
          />
          {/* panel */}
          <div className="relative w-64 h-full bg-card border-r border-border p-4 overflow-y-auto shadow-theme-xl theme-transition">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground hover:bg-muted/50"
              onClick={() => setIsMobileOpen(false)}
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>

            <div className="flex items-center gap-3 mb-8 px-2 mt-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg text-foreground">Admin</span>
            </div>

            <nav className="flex-1 space-y-1">
              {adminNavItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileOpen(false)}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-xl
                      text-[14px] font-medium transition-all duration-200
                      ${isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                      }
                    `}
                  >
                    <item.icon className="w-[18px] h-[18px] flex-shrink-0" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      )}

      {/* ── Desktop Sidebar ── */}
      <aside
        className={`
          hidden md:flex flex-col
          bg-card border-r border-border
          transition-all duration-300 z-10
          theme-transition
          ${isCollapsed ? 'w-[72px]' : 'w-64'}
        `}
      >
        <div className="sticky top-20 flex flex-col h-[calc(100vh-5rem)] p-3">

          {/* Top accent stripe */}
          <div className="h-0.5 w-full bg-gradient-to-r from-primary/50 via-primary to-accent/50 rounded-full mb-4" />

          {/* Collapse toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="mb-3 self-end text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-xl"
            onClick={() => setIsCollapsed(!isCollapsed)}
          >
            {isCollapsed
              ? <ChevronRight className="w-4 h-4" />
              : <ChevronLeft className="w-4 h-4" />
            }
          </Button>

          {/* Logo / Brand */}
          <div className={`flex items-center gap-3 px-1 mb-6 ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 shadow-glow">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            {!isCollapsed && (
              <span className="font-bold text-[16px] text-foreground tracking-tight">Admin</span>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden">
            {adminNavItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={isCollapsed ? item.label : undefined}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-xl
                    text-[14px] font-medium transition-all duration-200
                    ${isCollapsed ? 'justify-center' : ''}
                    ${isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }
                  `}
                >
                  <item.icon className="w-[18px] h-[18px] flex-shrink-0" />
                  {!isCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                  {isActive && !isCollapsed && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* User section */}
          <div className="border-t border-border pt-3 mt-3 shrink-0">
            <div className={`flex items-center gap-3 px-1 mb-2 ${isCollapsed ? 'justify-center' : ''}`}>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
                {user?.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-white text-xs font-semibold">
                    {user?.name?.[0]?.toUpperCase() || 'A'}
                  </span>
                )}
              </div>
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-foreground truncate">
                    {user?.name || 'Admin'}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {user?.email || 'admin@electromart.com'}
                  </p>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <button
                onClick={() => logout()}
                className="
                  flex items-center gap-3 w-full px-3 py-2.5 rounded-xl
                  text-[13px] font-medium transition-all duration-200
                  text-muted-foreground hover:text-red-500 hover:bg-red-500/8
                "
              >
                <LogOut className="w-[16px] h-[16px]" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* ── Main content area ── */}
      <main className="flex-1 min-w-0 transition-all duration-300 bg-background theme-transition">
        <div className="p-4 md:p-8 h-full">
          {children}
        </div>
      </main>

    </div>
  )
}
