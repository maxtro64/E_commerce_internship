'use client'

import React, { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle, Package, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

const SuccessContent = () => {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId') || 'N/A'

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="text-center max-w-md mx-auto px-4">
        <div className="w-24 h-24 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6 animate-scale-in">
          <CheckCircle className="w-12 h-12 text-green-500" />
        </div>
        
        <h1 className="text-3xl font-bold text-foreground mb-3">
          Order Confirmed!
        </h1>
        
        <p className="text-muted-foreground mb-2">
          Thank you for your purchase.
        </p>
        <p className="text-muted-foreground mb-6">
          Your payment was successful and your order has been placed.
        </p>
        
        <div className="bg-card border border-border rounded-lg p-4 mb-8">
          <div className="flex items-center justify-center gap-2 text-sm">
            <Package className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Order ID:</span>
            <span className="font-mono font-medium text-primary">{orderId}</span>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild>
            <Link href="/dashboard/orders">
              <Package className="w-4 h-4 mr-2" />
              View My Orders
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/products">
              Continue Shopping
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

const LoadingFallback = () => (
  <div className="min-h-[70vh] flex items-center justify-center">
    <Loader2 className="w-8 h-8 animate-spin text-primary" />
  </div>
)

const SuccessPage = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <SuccessContent />
    </Suspense>
  )
}

export default SuccessPage
