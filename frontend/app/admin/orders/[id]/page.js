'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Package, Clock, CheckCircle2, User, MapPin, CreditCard, ChevronRight, Hash, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ordersAPI } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'
import { useToast } from '@/components/toast/Toast'

const statusColors = {
  'Pending': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  'Processing': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'Shipped': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  'Delivered': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  'Cancelled': 'bg-rose-500/10 text-rose-500 border-rose-500/20',
}

// Handle params properly - in Next.js 14.2 params is a plain object
export default function AdminOrderDetailsPage(props) {
  // Get id from params - handle both Promise and object cases
  const params = props.params
  const id = typeof params === 'object' && !Array.isArray(params) ? params.id : params
  
  const router = useRouter()
  const { error: toastError, success } = useToast()
  
  const [order, setOrder] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await ordersAPI.getById(id)
        setOrder(res.data)
      } catch (err) {
        console.error('Failure fetching order:', err)
        toastError('Failed to load order details')
        router.push('/admin/orders')
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchOrder()
  }, [id, router, toastError])

  const handleStatusUpdate = async (newStatus) => {
    try {
      await ordersAPI.updateStatus(id, newStatus)
      success(`Order status updated to ${newStatus}`)
      setOrder(prev => ({ ...prev, status: newStatus }))
    } catch (err) {
      toastError('Failed to update status')
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-1/3 bg-white/5 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 w-full bg-white/5 rounded-2xl" />
            <div className="h-64 w-full bg-white/5 rounded-2xl" />
          </div>
          <div className="space-y-6">
            <div className="h-96 w-full bg-white/5 rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!order) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="hover:bg-white/5 text-neutral-400" asChild>
            <Link href="/admin/orders">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white tracking-tight">Order Details</h1>
              <Badge className={`rounded-lg font-bold uppercase tracking-wider text-[10px] ${statusColors[order.status] || statusColors.Pending}`}>
                {order.status}
              </Badge>
            </div>
            <p className="text-sm text-neutral-400 mt-1 flex items-center gap-2">
              <Hash className="w-4 h-4" /> {order.id}
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {order.status === 'Pending' && (
            <Button 
              className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl"
              onClick={() => handleStatusUpdate('Processing')}
            >
              Mark as Processing
            </Button>
          )}
          {order.status === 'Processing' && (
            <Button 
              className="bg-purple-500 hover:bg-purple-600 text-white rounded-xl"
              onClick={() => handleStatusUpdate('Shipped')}
            >
              Mark as Shipped
            </Button>
          )}
          {order.status === 'Shipped' && (
            <Button 
              className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl"
              onClick={() => handleStatusUpdate('Delivered')}
            >
              Mark as Delivered
            </Button>
          )}
          {order.status !== 'Cancelled' && order.status !== 'Delivered' && (
            <Button 
              variant="outline"
              className="border-rose-500/20 text-rose-500 hover:bg-rose-500/10 rounded-xl"
              onClick={() => handleStatusUpdate('Cancelled')}
            >
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-white/[0.02] border-white/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-400" />
                Order Items ({order.items?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 rounded-xl bg-white/[0.01] border border-white/5 group hover:border-white/10 transition-colors">
                    <div className="w-16 h-16 rounded-lg bg-white/5 overflow-hidden flex-shrink-0">
                      <img 
                        src={item.productImageUrl || '/placeholder.jpg'} 
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <p className="text-sm font-medium text-white truncate">{item.productName}</p>
                      <p className="text-xs text-neutral-400 mt-1">
                        Qty: {item.quantity} × {formatCurrency(item.unitPrice)}
                      </p>
                    </div>
                    <div className="flex items-center">
                      <p className="font-semibold text-white">{formatCurrency(item.totalPrice)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/[0.02] border-white/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-emerald-400" />
                Payment Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 mt-2 gap-y-6 gap-x-4 text-sm">
                <div>
                  <p className="text-neutral-500 uppercase tracking-wider text-[10px] font-semibold mb-1">Payment Method</p>
                  <p className="text-white font-medium capitalize">{order.paymentMethod || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-neutral-500 uppercase tracking-wider text-[10px] font-semibold mb-1">Status</p>
                  <Badge className={`rounded font-bold uppercase tracking-wider text-[10px] ${order.paymentStatus === 'Paid' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                    {order.paymentStatus || 'Pending'}
                  </Badge>
                </div>
                {order.razorpayOrderId && (
                  <div className="col-span-2 pt-4 border-t border-white/5">
                    <p className="text-neutral-500 uppercase tracking-wider text-[10px] font-semibold mb-2">Gateway References</p>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-neutral-400">Order ID:</span>
                        <span className="font-mono text-white bg-white/5 px-2 py-1 rounded">{order.razorpayOrderId}</span>
                      </div>
                      {order.razorpayPaymentId && (
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-neutral-400">Transaction ID:</span>
                          <span className="font-mono text-white bg-white/5 px-2 py-1 rounded">{order.razorpayPaymentId}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-white/[0.02] border-white/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <User className="w-5 h-5 text-blue-400" />
                Customer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <p className="font-medium text-white">{order.userName}</p>
                <p className="text-sm text-neutral-400">{order.userEmail}</p>
              </div>

              <div className="mt-6 pt-6 border-t border-white/5">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-neutral-400" />
                  <p className="text-sm font-semibold text-white">Shipping Address</p>
                </div>
                <div className="text-sm text-neutral-400 space-y-1 pl-6">
                  <p>{order.shippingAddress || 'No address provided'}</p>
                  {order.shippingCity && <p>{order.shippingCity}, {order.shippingPostalCode}</p>}
                  {order.shippingCountry && <p>{order.shippingCountry}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/[0.02] border-white/5 rounded-2xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 pt-2">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-400">Subtotal</span>
                  <span className="text-white">{formatCurrency(order.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-400">Shipping</span>
                  <span className="text-white">Calculated at checkout</span>
                </div>
                <div className="border-t border-white/5 pt-3 mt-3 flex justify-between items-center">
                  <span className="font-semibold text-white">Total</span>
                  <span className="text-xl font-bold text-white">{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
