'use client'

import { useAuth } from '@/context/AuthContext'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { HeartOff, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import useWishlistStore from '@/store/wishlistStore'
import ProductGrid from '@/components/products/ProductGrid'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'

const WishlistPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const { items } = useWishlistStore()

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/signin?callbackUrl=/dashboard/wishlist'
    }
    return null
  }

  return (
    <div className="min-h-screen py-12 bg-[#020617]">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <DashboardSidebar />
          </div>

          <div className="lg:w-3/4 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">My Wishlist</h1>
                <p className="text-slate-400">Products you've saved for later</p>
              </div>
            </div>

            {items.length === 0 ? (
              <Card className="bg-white/5 backdrop-blur-xl border-dashed border-white/10 py-20 rounded-3xl">
                <CardContent className="flex flex-col items-center text-center">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                    <HeartOff className="w-10 h-10 text-slate-500" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Your Wishlist is Empty</h3>
                  <p className="text-slate-400 max-w-sm mb-8">
                    Tap the heart icon on any product to save it here. Keep track of items you're interested in.
                  </p>
                  <Button asChild size="lg" className="rounded-2xl">
                    <Link href="/products">Explore Tech</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-8">
                <div className="flex items-center gap-4 bg-white/5 px-6 py-4 rounded-2xl border border-white/5">
                   <ShoppingBag className="w-6 h-6 text-primary" />
                   <p className="text-white">You have <span className="font-bold text-primary">{items.length} items</span> saved.</p>
                </div>
                {/* Use the ProductGrid to display wishlist items */}
                <ProductGrid products={items} isLoading={false} columns={3} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default WishlistPage
