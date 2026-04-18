'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useCart } from '@/hooks/useCart'
import { useAuth } from '@/context/AuthContext'
import { formatCurrency } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

const CartDrawer = () => {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    totalPrice,
    totalItems,
  } = useCart()
  const { isAuthenticated } = useAuth()

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const handleCheckout = () => {
    closeCart()
    if (!isAuthenticated) {
      window.location.href = '/auth/signin?callbackUrl=/checkout'
    } else {
      window.location.href = '/checkout'
    }
  }

  const shippingFree = totalPrice() >= 50
  const shippingCost = shippingFree ? 0 : 9.99
  const tax = totalPrice() * 0.08
  const finalTotal = totalPrice() + shippingCost + tax

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="cart-backdrop" 
            onClick={closeCart} 
          />

          {/* Drawer Panel */}
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="cart-panel flex flex-col theme-transition shadow-theme-xl"
          >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border bg-card/10">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold text-foreground tracking-tight">Shopping Bag</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[12px] font-bold border border-primary/20">
              {totalItems()}
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="btn-icon-hover rounded-full hover:bg-muted"
            onClick={closeCart}
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </Button>
        </div>

        {/* Cart Items or Empty State */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-6 animate-float">
              <ShoppingBag className="w-10 h-10 text-muted-foreground/30" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">The bag is empty</h3>
            <p className="text-sm text-muted-foreground mb-8 max-w-[240px] font-medium leading-relaxed">
              Looks like you haven&apos;t added any items yet. Start shopping our latest tech.
            </p>
            <Button onClick={closeCart} asChild className="btn-hover-lift rounded-full h-12 px-8 shadow-glow">
              <Link href="/products" className="font-semibold">
                Explore Products
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        ) : (
          <>
            {/* Items List */}
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-6">
                {items.map((item) => (
                  <div
                    key={item._id || item.id}
                    className="flex gap-4 group relative"
                  >
                    {/* Product Image */}
                    <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-card border border-border/50 flex-shrink-0 theme-transition group-hover:border-primary/20 shadow-sm">
                      <Image
                        src={item.image || '/placeholder.jpg'}
                        alt={item.name}
                        fill
                        className="object-contain p-2"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0 pr-8">
                      <Link
                        href={`/product/${item._id || item.id}`}
                        className="text-[15px] font-bold text-foreground hover:text-primary transition-colors line-clamp-1 tracking-tight"
                        onClick={closeCart}
                      >
                        {item.name}
                      </Link>

                      {item.category && (
                        <p className="text-[11px] text-muted-foreground mt-0.5 capitalize font-bold tracking-widest uppercase">{item.category}</p>
                      )}

                      <div className="flex items-center justify-between mt-4">
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-1 bg-muted/50 border border-border/60 rounded-xl p-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-card hover:shadow-sm"
                            onClick={() => updateQuantity(item._id || item.id, item.quantity - 1)}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </Button>
                          <span className="w-8 text-center text-sm font-bold text-foreground">
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg hover:bg-card hover:shadow-sm"
                            onClick={() => updateQuantity(item._id || item.id, item.quantity + 1)}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </Button>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          {item.discountedPrice ? (
                            <div className="flex flex-col items-end">
                              <p className="text-[15px] font-bold text-primary">
                                {formatCurrency(item.discountedPrice * item.quantity)}
                              </p>
                              <p className="text-[11px] text-muted-foreground/50 line-through font-medium">
                                {formatCurrency(item.price * item.quantity)}
                              </p>
                            </div>
                          ) : (
                            <p className="text-[15px] font-bold text-foreground">
                              {formatCurrency(item.price * item.quantity)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute -top-1 -right-1 h-8 w-8 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all shadow-sm bg-card border border-border"
                      onClick={() => removeItem(item._id || item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-6 border-t border-border bg-card/50 backdrop-blur-md">
              {/* Free Shipping Progress */}
              {!shippingFree && (
                <div className="mb-6 p-4 rounded-2xl bg-primary/5 border border-primary/10">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">
                      Free Shipping Goal
                    </p>
                    <span className="text-[11px] text-primary font-bold">
                       {Math.round((totalPrice() / 50) * 100)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden border border-border/50">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((totalPrice() / 50) * 100, 100)}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-primary via-indigo-400 to-accent"
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                  <p className="text-[12px] text-muted-foreground mt-3 font-medium">
                    Add <span className="text-foreground font-bold">{formatCurrency(50 - totalPrice())}</span> more to unlock <span className="text-green-500 font-bold">FREE SHIPPING</span>
                  </p>
                </div>
              )}

              {/* Totals */}
              <div className="space-y-3 mb-8">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">Subtotal</span>
                  <span className="font-bold text-foreground">{formatCurrency(totalPrice())}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">Shipping Fee</span>
                  <span className="font-bold">
                    {shippingFree ? (
                      <span className="text-green-600 dark:text-green-400 font-bold tracking-tight">FREE</span>
                    ) : (
                      <span className="text-foreground">{formatCurrency(shippingCost)}</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">Estimate Tax (8%)</span>
                  <span className="font-bold text-foreground">{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between items-end pt-4 border-t border-border mt-2">
                  <span className="font-bold text-foreground text-base">Order Total</span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-foreground tracking-tighter block">{formatCurrency(finalTotal)}</span>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Incl. all taxes</span>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              <div className="space-y-3">
                <Button
                  className="w-full h-14 rounded-2xl text-base font-bold btn-hover-lift shadow-glow"
                  size="lg"
                  onClick={handleCheckout}
                >
                  Checkout Now
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>

                <Button
                  variant="ghost"
                  className="w-full h-12 rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-muted"
                  onClick={closeCart}
                >
                  Continue Shopping
                </Button>
              </div>
            </div>
          </>
        )}
      </motion.div>
      </>
      )}
    </AnimatePresence>
  )
}

export default CartDrawer