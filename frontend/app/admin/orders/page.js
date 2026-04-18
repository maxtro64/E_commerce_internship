'use client'

import { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Eye, 
  MoreHorizontal, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Package,
  ArrowRight,
  TrendingUp,
  ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ordersAPI } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'
import { useToast } from '@/components/toast/Toast'
import Link from 'next/link'

const statusColors = {
  'Pending': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  'Processing': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'Shipped': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  'Delivered': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  'Cancelled': 'bg-rose-500/10 text-rose-500 border-rose-500/20',
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const { success, error: toastError } = useToast()

  const fetchOrders = async () => {
    try {
      setIsLoading(true)
      const res = await ordersAPI.getAll()
      setOrders(res.data || [])
    } catch (err) {
      console.error('Failed to fetch orders:', err)
      toastError('Failed to load orders')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await ordersAPI.updateStatus(id, newStatus)
      success(`Order status updated to ${newStatus}`)
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o))
    } catch (err) {
      toastError('Failed to update order status')
    }
  }

  const filteredOrders = orders.filter(order => 
    order.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.userEmail?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Orders</h1>
          <p className="text-sm text-neutral-400 mt-1">Manage customer orders and fulfillment status.</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white/[0.02] border-white/5 rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Pending Orders</p>
                <p className="text-2xl font-bold text-white leading-tight">
                  {orders.filter(o => o.status === 'Pending').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/[0.02] border-white/5 rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">In Fulfillment</p>
                <p className="text-2xl font-bold text-white leading-tight">
                  {orders.filter(o => o.status === 'Processing' || o.status === 'Shipped').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/[0.02] border-white/5 rounded-2xl">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-neutral-400 font-medium uppercase tracking-wider">Completed Orders</p>
                <p className="text-2xl font-bold text-white leading-tight">
                  {orders.filter(o => o.status === 'Delivered').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/[0.02] border-white/5 rounded-2xl overflow-hidden">
        <CardContent className="p-0">
          {/* Filters Bar */}
          <div className="p-4 border-b border-white/5 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <Input 
                placeholder="Search orders by ID, name, or email..." 
                className="pl-10 bg-white/5 border-white/10 rounded-xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="outline" className="border-white/10 text-neutral-400 hover:bg-white/5 rounded-xl">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/[0.01] border-b border-white/5">
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Order ID</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Total</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan="6" className="px-6 py-6 border-b border-white/5">
                        <div className="h-6 w-full bg-white/5 rounded" />
                      </td>
                    </tr>
                  ))
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-20 text-center text-neutral-500">
                      No orders found
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-white/[0.01] transition-colors group text-[14px]">
                      <td className="px-6 py-4 font-mono text-white">{order.id}</td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-white">{order.userName}</p>
                        <p className="text-[12px] text-neutral-500">{order.userEmail}</p>
                      </td>
                      <td className="px-6 py-4 text-neutral-400">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 font-semibold text-white">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={`rounded-lg font-bold uppercase tracking-wider text-[10px] ${statusColors[order.status] || statusColors.Pending}`}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10" asChild>
                            <Link href={`/admin/orders/${order.id}`}>
                              <Eye className="w-4 h-4 text-neutral-400" />
                            </Link>
                          </Button>
                          
                          {/* Quick Status Toggles */}
                          {order.status === 'Pending' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-blue-400 hover:bg-blue-500/10"
                              onClick={() => handleStatusUpdate(order.id, 'Processing')}
                            >
                              <ArrowRight className="w-4 h-4" />
                            </Button>
                          )}
                          {order.status === 'Processing' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-emerald-400 hover:bg-emerald-500/10"
                              onClick={() => handleStatusUpdate(order.id, 'Delivered')}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-center pt-4">
        <Button variant="ghost" className="text-blue-400 font-medium hover:bg-blue-500/5 group">
           Refresh Data <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
        </Button>
      </div>
    </div>
  )
}
