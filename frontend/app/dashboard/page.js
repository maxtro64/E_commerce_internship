'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { ordersAPI } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Package, Clock, CheckCircle, XCircle, Truck, ShoppingBag, ChevronRight } from 'lucide-react'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'

const ORDER_STATUS_CONFIG = {
  Pending: { icon: Clock, color: 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20', label: 'Pending' },
  Processing: { icon: Package, color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20', label: 'Processing' },
  Shipped: { icon: Truck, color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20', label: 'Shipped' },
  Delivered: { icon: CheckCircle, color: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20', label: 'Delivered' },
  Cancelled: { icon: XCircle, color: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20', label: 'Cancelled' },
}

const DashboardPage = () => {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = '/auth/signin?callbackUrl=/dashboard'
      return
    }

    if (user) {
      fetchOrders()
    }
  }, [user, isAuthenticated, authLoading])

  const fetchOrders = async () => {
    try {
      setIsLoading(true)
      const response = await ordersAPI.getMyOrders()
      const orderList = response?.data || (Array.isArray(response) ? response : [])
      setOrders(orderList)
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      setOrders([])
    } finally {
      setIsLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background theme-transition">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen py-12 bg-background theme-transition">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Reusable Sidebar */}
          <div className="lg:w-1/4">
            <DashboardSidebar />
          </div>

          {/* Main Dashboard Content */}
          <div className="lg:w-3/4 space-y-8 animate-fade-in">
            {/* Hero Welcome */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-accent/5 to-transparent border border-border p-8 md:p-10 mb-8 shadow-theme">
              <div className="relative z-10">
                <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 tracking-tight">
                  Welcome back, <span className="text-primary">{user?.name?.split(' ')[0] || 'Member'}</span>
                </h1>
                <p className="text-muted-foreground max-w-lg mb-6 font-medium">
                  You have <span className="text-foreground font-semibold">{orders.length} orders</span> in your history. 
                  Check your current deliveries and track your spending.
                </p>
                <div className="flex flex-wrap gap-4">
                   <div className="bg-card/50 backdrop-blur-md rounded-2xl px-5 py-3 border border-border shadow-theme-sm">
                      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 font-bold">Total Spent</p>
                      <p className="text-xl font-bold text-foreground">
                        {formatCurrency(orders.reduce((acc, curr) => acc + (curr.totalAmount || 0), 0))}
                      </p>
                   </div>
                   <div className="bg-card/50 backdrop-blur-md rounded-2xl px-5 py-3 border border-border shadow-theme-sm">
                      <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 font-bold">Completed Orders</p>
                      <p className="text-xl font-bold text-foreground">
                        {orders.filter(o => o.status === 'Delivered').length}
                      </p>
                   </div>
                </div>
              </div>
              {/* Abstract decorative element */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] rounded-full -mr-20 -mt-20 opacity-50" />
            </div>

            {/* Orders List Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-foreground flex items-center tracking-tight">
                  <ShoppingBag className="w-6 h-6 mr-3 text-primary" />
                  Recent Orders
                </h2>
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-40 rounded-3xl bg-muted animate-pulse border border-border" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <Card className="bg-card border-dashed border-border py-20 rounded-3xl shadow-theme">
                  <CardContent className="flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
                      <ShoppingBag className="w-10 h-10 text-muted-foreground/40" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">No orders found</h3>
                    <p className="text-muted-foreground max-w-sm mb-8 font-medium">
                      It looks like you haven't placed any orders yet. Start exploring our latest electronics today.
                    </p>
                    <Button asChild size="lg" className="rounded-2xl shadow-glow">
                      <Link href="/products">Shop Latest Tech</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => {
                    const statusConfig = ORDER_STATUS_CONFIG[order.status] || ORDER_STATUS_CONFIG.Pending
                    const StatusIcon = statusConfig.icon

                    return (
                      <Card 
                        key={order.id} 
                        className="bg-card hover:bg-muted/30 border-border overflow-hidden transition-all duration-300 group rounded-3xl shadow-theme-sm hover:shadow-theme"
                      >
                        <CardContent className="p-0">
                          <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="flex items-center gap-5">
                              <div className="p-4 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                                <Package className="w-6 h-6 text-primary" />
                              </div>
                              <div>
                                <h4 className="font-bold text-foreground text-lg tracking-tight">Order #{order.id.slice(0, 8)}...</h4>
                                <p className="text-sm text-muted-foreground font-medium">
                                  Placed on {formatDate(order.createdAt)}
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-4">
                              <div className="text-right mr-4">
                                <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 font-bold">Total</p>
                                <p className="text-xl font-bold text-foreground">
                                  {formatCurrency(order.totalAmount)}
                                </p>
                              </div>
                              <Badge className={`${statusConfig.color} px-4 py-1.5 rounded-xl border flex items-center font-bold tracking-tight shadow-sm`}>
                                <StatusIcon className="w-4 h-4 mr-2" />
                                {statusConfig.label}
                              </Badge>
                              <Button variant="ghost" size="icon" className="rounded-full hover:bg-muted" asChild>
                                <Link href={`/orders/${order.id}`}>
                                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                                </Link>
                              </Button>
                            </div>
                          </div>

                          {/* Quick Items Preview */}
                          {order.items && order.items.length > 0 && (
                            <div className="px-6 py-4 bg-muted/30 border-t border-border flex items-center gap-3 overflow-hidden">
                               {order.items.slice(0, 4).map((item, idx) => (
                                 <div key={idx} className="flex items-center bg-card rounded-full px-3 py-1 border border-border shadow-sm">
                                    <span className="text-xs text-muted-foreground font-medium truncate max-w-[100px]">{item.name}</span>
                                    <span className="text-xs text-primary ml-1 font-bold">x{item.quantity}</span>
                                 </div>
                               ))}
                               {order.items.length > 4 && (
                                 <span className="text-xs text-muted-foreground/60 font-medium">+{order.items.length - 4} more</span>
                               )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage