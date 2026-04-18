'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { ordersAPI } from '@/lib/api'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { formatCurrency, formatDate } from '@/lib/utils'
import {
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  ArrowLeft,
  CreditCard,
  MapPin,
  Calendar,
  Loader2
} from 'lucide-react'

const ORDER_STATUS_CONFIG = {
  pending: { icon: Clock, color: 'bg-yellow-500', label: 'Pending' },
  processing: { icon: Package, color: 'bg-blue-500', label: 'Processing' },
  shipped: { icon: Truck, color: 'bg-purple-500', label: 'Shipped' },
  delivered: { icon: CheckCircle, color: 'bg-green-500', label: 'Delivered' },
  cancelled: { icon: XCircle, color: 'bg-red-500', label: 'Cancelled' },
}

const OrderDetailPage = () => {
  const params = useParams()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [order, setOrder] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = `/auth/signin?callbackUrl=/orders/${params.id}`
      return
    }

    if (isAuthenticated && params.id) {
      fetchOrder()
    }
  }, [isAuthenticated, authLoading, params.id])

  const fetchOrder = async () => {
    try {
      setIsLoading(true)
      const response = await ordersAPI.getById(params.id)
      setOrder(response.data || response)
    } catch (error) {
      console.error('Failed to fetch order details:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen py-8 md:py-12 flex items-center justify-center flex-col">
         <h1 className="text-2xl font-bold mb-4">Order Not Found</h1>
         <Button asChild><Link href="/orders">Back to My Orders</Link></Button>
      </div>
    )
  }

  const statusConfig = ORDER_STATUS_CONFIG[order.status.toLowerCase()] || ORDER_STATUS_CONFIG.pending
  const StatusIcon = statusConfig.icon

  return (
    <div className="min-h-screen py-8 md:py-12 bg-black/5 selection:bg-blue-500/30">
      <div className="container mx-auto px-4 max-w-4xl">
        <Button variant="ghost" className="mb-6 hover:bg-white/10" asChild>
          <Link href="/orders">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Orders
          </Link>
        </Button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Order #{order.id}</h1>
            <div className="flex items-center gap-2 text-muted-foreground mt-1">
              <Calendar className="w-4 h-4" />
              <span>Placed on {formatDate(order.createdAt)}</span>
            </div>
          </div>
          <Badge className={`${statusConfig.color} text-white px-4 py-1 text-sm font-semibold rounded-full`}>
            <StatusIcon className="w-4 h-4 mr-2" />
            {statusConfig.label}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium">{order.shippingAddress}</p>
              <p className="text-sm">{order.shippingCity}, {order.shippingCountry}</p>
              <p className="text-sm">{order.shippingPostalCode}</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CreditCard className="w-4 h-4" /> Payment Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium">{order.paymentMethod}</p>
              <p className="text-sm mt-1 flex items-center gap-2">
                Status: 
                <Badge variant={order.paymentStatus === 'Paid' ? 'default' : 'secondary'} className="text-[10px] h-5">
                  {order.paymentStatus}
                </Badge>
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Package className="w-4 h-4" /> Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-primary">{formatCurrency(order.totalAmount)}</p>
              <p className="text-sm text-muted-foreground">{order.items.length} Items</p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-card border-border mb-8">
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {order.items.map((item, index) => (
              <div key={index} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0 border-b last:border-0 border-border">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-surface border border-border flex-shrink-0">
                  <img
                    src={item.productImageUrl || '/placeholder.jpg'}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground text-lg">{item.productName}</h4>
                  <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-foreground">{formatCurrency(item.totalPrice)}</p>
                  <p className="text-xs text-muted-foreground">{formatCurrency(item.unitPrice)} each</p>
                </div>
              </div>
            ))}

            <div className="mt-8 pt-6 border-t border-border space-y-2">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between text-xl font-bold text-foreground">
                <span>Total Amount</span>
                <span className="text-primary">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button variant="outline" asChild>
            <Link href="/products">Continue Shopping</Link>
          </Button>
          <Button>Download Invoice</Button>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage
