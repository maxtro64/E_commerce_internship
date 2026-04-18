'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Minus, Plus, Trash2, ShoppingBag, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/context/CartContext'
import { formatCurrency } from '@/lib/utils'



const CartPageContent = () => {
  
  const {
    items,
    updateQuantity,
    removeItem,
    totalPrice,
    totalItems,
  } = useCart()

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-background theme-transition">
        <div className="text-center animate-fade-in">
          <div className="w-28 h-28 rounded-3xl bg-card border border-border flex items-center justify-center mx-auto mb-8 shadow-theme-md theme-transition">
            <ShoppingBag className="w-12 h-12 text-muted-foreground" strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-3 tracking-tight">
            Your bag is empty.
          </h2>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto text-[15px]">
            When you add products to your bag, they will appear here.
          </p>
          <Button
            asChild
            className="h-12 px-8 rounded-full font-medium btn-hover-lift"
          >
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-16 md:py-24 bg-background theme-transition">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">

        {/* Page Header */}
        <div className="mb-12 border-b border-border pb-8 flex items-baseline justify-between">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">
            Review your bag.
          </h1>
          <p className="text-lg text-muted-foreground font-medium">
            {totalItems()} item{totalItems() !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">

          {/* ── Cart Items ── */}
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="space-y-5">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="
                    group flex gap-6 md:gap-8 p-6 rounded-[24px]
                    bg-card/60 border border-border
                    hover:bg-card hover:border-border/80
                    transition-all duration-300
                    theme-transition
                    shadow-theme-sm hover:shadow-theme-md
                  "
                >
                  {/* Product Image */}
                  <Link href={`/product/${item._id}`} className="flex-shrink-0">
                    <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-2xl overflow-hidden bg-muted/30 flex items-center justify-center">
                      <Image
                        src={item.image || '/placeholder.jpg'}
                        alt={item.name}
                        fill
                        className="object-contain p-4 drop-shadow-xl group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </Link>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <Link
                            href={`/product/${item._id}`}
                            className="text-xl font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 tracking-tight leading-snug"
                          >
                            {item.name}
                          </Link>
                          {item.category && (
                            <p className="text-[12px] font-semibold text-muted-foreground mt-1 uppercase tracking-widest">
                              {item.category}
                            </p>
                          )}
                        </div>

                        {/* Remove Button */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 -mt-2 -mr-2 rounded-full flex-shrink-0"
                          onClick={() => removeItem(item._id)}
                        >
                          <Trash2 className="w-[17px] h-[17px]" strokeWidth={1.5} />
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-end justify-between mt-4 gap-4">
                      {/* Quantity control */}
                      <div className="flex items-center gap-4">
                        <span className="text-[13px] font-medium text-muted-foreground">Qty</span>
                        <div className="flex items-center bg-muted/40 border border-border rounded-full h-10 px-1 hover:border-primary/30 transition-colors">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full text-foreground hover:bg-primary/10 hover:text-primary"
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </Button>
                          <span className="w-8 text-center text-sm font-semibold text-foreground">
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full text-foreground hover:bg-primary/10 hover:text-primary"
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        {item.discountedPrice ? (
                          <div className="flex flex-col items-end">
                            <p className="text-sm font-medium text-muted-foreground line-through mb-0.5">
                              {formatCurrency(item.price * item.quantity)}
                            </p>
                            <p className="text-[22px] font-bold text-primary tracking-tight leading-none">
                              {formatCurrency(item.discountedPrice * item.quantity)}
                            </p>
                          </div>
                        ) : (
                          <p className="text-[22px] font-bold text-foreground tracking-tight leading-none">
                            {formatCurrency(item.price * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Shopping */}
            <div className="mt-10">
              <Button variant="link" className="text-primary hover:text-primary/80 px-0 group" asChild>
                <Link href="/products" className="flex items-center text-base">
                  <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                  Continue Shopping
                </Link>
              </Button>
            </div>
          </div>

          {/* ── Order Summary ── */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div
              className="
                bg-card border border-border rounded-[28px] p-8
                sticky top-32
                shadow-theme-xl backdrop-blur-xl
                theme-transition
              "
            >
              <h2 className="text-[22px] font-bold text-foreground mb-8 tracking-tight">
                Order Summary
              </h2>

              <div className="space-y-4 mb-8 text-[15px]">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-medium text-foreground">{formatCurrency(totalPrice())}</span>
                </div>

                <div className="flex justify-between text-muted-foreground">
                  <span>Estimated Shipping</span>
                  <span className="font-medium text-foreground">
                    {totalPrice() >= 50 ? 'Free' : formatCurrency(9.99)}
                  </span>
                </div>

                <div className="flex justify-between text-muted-foreground">
                  <span>Estimated Tax</span>
                  <span className="font-medium text-foreground">
                    {formatCurrency(totalPrice() * 0.08)}
                  </span>
                </div>
              </div>

              <div className="border-t border-border pt-6 mb-8">
                <div className="flex justify-between items-end">
                  <span className="text-lg font-medium text-foreground">Total</span>
                  <span className="text-3xl font-bold text-foreground tracking-tight">
                    {formatCurrency(
                      totalPrice() + (totalPrice() >= 50 ? 0 : 9.99) + totalPrice() * 0.08
                    )}
                  </span>
                </div>
              </div>

              {/* Checkout CTA */}
              <Button
                className="w-full h-14 rounded-2xl text-base font-semibold shadow-theme-md mb-4 btn-hover-lift"
                asChild
              >
                <Link href="/checkout">Check Out</Link>
              </Button>

              {/* Security badge */}
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                <span>Secure SSL checkout</span>
              </div>

              {/* Free shipping nudge */}
              {totalPrice() < 50 && (
                <div className="mt-8 p-4 rounded-2xl bg-primary/8 border border-primary/20 text-center">
                  <p className="text-[13px] font-medium text-primary">
                    You&apos;re only{' '}
                    <span className="font-bold">{formatCurrency(50 - totalPrice())}</span>{' '}
                    away from free shipping!
                  </p>
                  {/* Progress bar */}
                  <div className="mt-3 h-1.5 rounded-full bg-primary/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                      style={{ width: `${Math.min((totalPrice() / 50) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default CartPageContent
