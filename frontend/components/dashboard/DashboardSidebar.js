'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { User, ShoppingBag, Heart, Settings, LogOut, Shield } from 'lucide-react'

const DashboardSidebar = () => {
  const { user, logout, role } = useAuth()
  const pathname = usePathname()

  const navItems = [
    {
      label: 'My Orders',
      icon: ShoppingBag,
      href: '/dashboard',
    },
    {
      label: 'Profile',
      icon: User,
      href: '/dashboard/profile',
    },
    {
      label: 'Wishlist',
      icon: Heart,
      href: '/dashboard/wishlist',
    },
    {
      label: 'Settings',
      icon: Settings,
      href: '/dashboard/settings',
    },
  ]

  const isActive = (href) => {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  return (
    <div
      className={`
        theme-transition rounded-2xl border border-border
        bg-card/80 backdrop-blur-xl
        sticky top-24 overflow-hidden
        shadow-theme-md
      `}
    >
      {/* Top accent line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-primary/60 via-primary to-accent/60" />

      <div className="p-6">
        {/* User profile section */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-primary to-accent p-[2px] mb-4 mx-auto">
              <div className="w-full h-full rounded-full bg-card flex items-center justify-center overflow-hidden">
                {user?.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-9 h-9 text-primary" />
                )}
              </div>
            </div>
            {role === 'Admin' && (
              <Badge className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground border-none px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase shadow-md">
                <Shield className="w-3 h-3 mr-1" />
                Admin
              </Badge>
            )}
          </div>
          <h3 className="font-bold text-foreground text-[17px] tracking-tight truncate px-2 mt-1">
            {user?.name || 'Customer'}
          </h3>
          <p className="text-sm text-muted-foreground truncate px-4 mt-0.5">
            {user?.email}
          </p>
        </div>

        {/* Navigation items */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl
                  text-[14px] font-medium transition-all duration-200
                  ${active
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }
                `}
              >
                <item.icon
                  className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
                    active ? 'text-primary' : ''
                  }`}
                />
                {item.label}
                {active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Sign out */}
        <div className="mt-6 pt-6 border-t border-border">
          <button
            onClick={logout}
            className="
              flex items-center gap-3 w-full px-4 py-3 rounded-xl
              text-[14px] font-medium transition-all duration-200
              text-muted-foreground hover:text-red-500 hover:bg-red-500/8
            "
          >
            <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}

export default DashboardSidebar
