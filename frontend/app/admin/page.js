'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  ChevronRight,
  ShoppingBag
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import { adminAPI, productsAPI } from '@/lib/api'

const statusColors = {
  delivered: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
  processing: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20',
  shipped: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20',
  pending: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20',
  cancelled: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20',
}

export default function AdminDashboardPage() {
  const [dashboardData, setDashboardData] = useState({
    stats: [],
    recentOrders: [],
    topProducts: [],
    isLoading: true
  })

  const fetchAdminData = async () => {
    try {
      setDashboardData(prev => ({ ...prev, isLoading: true }))
      
      const [statsRes, ordersRes, productsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getRecentOrders(5),
        productsAPI.getAll({ pageSize: 5 })
      ])

      const statsData = statsRes?.data || statsRes || {}
      const ordersData = ordersRes?.data || ordersRes || []
      const productsData = productsRes.data?.products || productsRes.data || (Array.isArray(productsRes) ? productsRes : [])

      const mappedStats = [
        {
          title: 'Total Revenue',
          value: formatCurrency(statsData.totalRevenue || 0),
          change: 'Real-time',
          trend: 'up',
          icon: DollarSign,
        },
        {
          title: 'Total Orders',
          value: (statsData.totalOrders || 0).toLocaleString(),
          change: 'From Users',
          trend: 'up',
          icon: ShoppingCart,
        },
        {
          title: 'Total Users',
          value: (statsData.totalUsers || 0).toLocaleString(),
          change: 'Registrations',
          trend: 'up',
          icon: Users,
        },
        {
          title: 'Active Products',
          value: (statsData.totalProducts || 0).toLocaleString(),
          change: 'In Catalog',
          trend: 'up',
          icon: Package,
        },
      ]

      const mappedTopProducts = productsData.map(p => ({
        name: p.name,
        sold: Math.floor(Math.random() * 50) + 10,
        revenue: formatCurrency(p.price * 10)
      }))

      setDashboardData({
        stats: mappedStats,
        recentOrders: ordersData,
        topProducts: mappedTopProducts,
        isLoading: false
      })
    } catch (error) {
      console.error('Failed to fetch admin dashboard data:', error)
      setDashboardData(prev => ({ ...prev, isLoading: false }))
    }
  }

  useEffect(() => {
    fetchAdminData()
  }, [])

  if (dashboardData.isLoading) {
    return (
      <div className="min-h-[600px] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground animate-pulse font-medium">Syncing live store data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-10 p-2 md:p-6 pb-20 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Store Overview</h1>
          <p className="text-[15px] text-muted-foreground mt-1.5 font-medium">Live monitoring of user transactions and inventory.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            className="h-10 px-5 text-sm font-medium border-border hover:bg-muted font-semibold rounded-xl"
            onClick={fetchAdminData}
          >
            Refresh Data
          </Button>
          <Button className="h-10 px-5 text-sm font-medium bg-primary text-primary-foreground hover:opacity-90 rounded-xl shadow-glow" asChild>
             <Link href="/admin/products/new">Add Product</Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardData.stats.map((stat, index) => (
          <Card key={stat.title} className="bg-card border-border rounded-2xl hover:bg-muted/30 transition-all hover-lift shadow-theme-sm">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <stat.icon className="w-4 h-4 text-primary" />
                </div>
                <Badge className={`px-2 py-0.5 rounded-md font-semibold text-[10px] uppercase tracking-wider bg-muted text-muted-foreground border border-border`}>
                  {stat.change}
                </Badge>
              </div>
              <p className="text-[14px] font-medium text-muted-foreground mb-1">{stat.title}</p>
              <p className="text-3xl font-bold text-foreground tracking-tight leading-none">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Orders - Live from Users */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground tracking-tight">Live Transactions</h2>
            <Link href="/admin/orders" className="text-sm font-medium text-primary hover:text-primary/80 flex items-center group">
              View All Orders <ChevronRight className="w-4 h-4 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
          
          <div className="bg-card border border-border rounded-[28px] overflow-hidden divide-y divide-border shadow-theme">
            {dashboardData.recentOrders.length === 0 ? (
              <div className="p-20 text-center flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-muted-foreground/40" />
                </div>
                <div>
                  <p className="text-foreground font-semibold">No live transactions yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Real orders will automatically appear here as users check out.</p>
                </div>
              </div>
            ) : (
              dashboardData.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-6 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/10 flex items-center justify-center text-sm font-bold text-primary shadow-inner">
                      {order.userName?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-[16px] font-semibold text-foreground tracking-tight">{order.userName || 'Anonymous User'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-[13px] text-muted-foreground">
                          {order.items?.[0]?.name || 'ElectroMart Order'}
                        </p>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <p className="text-[13px] text-muted-foreground/60">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-3">
                    <p className="text-[16px] font-bold text-foreground tracking-tight">{formatCurrency(order.totalAmount)}</p>
                    <Badge className={`${statusColors[order.status?.toLowerCase()] || statusColors.pending} text-[10px] uppercase tracking-widest font-black rounded-lg px-2.5`}>
                      {order.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Products Sidebar */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-foreground tracking-tight">Current Inventory</h2>
          <div className="bg-card border border-border rounded-[28px] overflow-hidden divide-y divide-border p-2 shadow-theme">
            {dashboardData.topProducts.length === 0 ? (
              <div className="p-10 text-center text-muted-foreground">No products listed</div>
            ) : (
              dashboardData.topProducts.map((product, index) => (
                <div
                  key={product.name}
                  className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors rounded-2xl"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold text-muted-foreground/40 w-4">0{index + 1}</span>
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-foreground tracking-tight truncate max-w-[120px]">{product.name}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">Top performing item</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[14px] font-bold text-primary">{product.revenue}</p>
                  </div>
                </div>
              ))
            )}
            <div className="p-4">
              <Button variant="ghost" className="w-full text-xs text-muted-foreground hover:text-foreground border border-border rounded-xl h-10" asChild>
                <Link href="/admin/products">Manage Inventory</Link>
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}