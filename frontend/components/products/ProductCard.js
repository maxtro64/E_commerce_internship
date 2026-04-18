'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { Heart, ShoppingBag, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useCart } from '@/hooks/useCart'
import useWishlistStore from '@/store/wishlistStore'
import { formatCurrency, calculateDiscount } from '@/lib/utils'

const ProductCard = ({ product }) => {
  const [isHovered, setIsHovered] = useState(false)
  const { addItem } = useCart()
  const { toggleItem, isInWishlist } = useWishlistStore()
  
  // Support both backend 'id' and frontend '_id' conventions
  const productId = product.id || product._id
  const isWishlisted = isInWishlist(productId)

  const {
    name,
    image,
    price,
    discountedPrice,
    rating,
    reviewCount,
    stock,
    category,
  } = product

  const hasDiscount = discountedPrice && discountedPrice < price
  const discountPercent = hasDiscount ? calculateDiscount(price, discountedPrice) : 0
  const isOutOfStock = stock === 0

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isOutOfStock) {
      addItem(product, 1)
      toast.success(`${name} added to cart!`, {
        icon: '🛍️',
      })
    }
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    e.stopPropagation()
    toggleItem(product)
    if (isWishlisted) {
      toast('Removed from wishlist', { icon: '💔' })
    } else {
      toast.success('Added to wishlist', { icon: '❤️' })
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -5 }}
    >
      <Link href={`/product/${productId}`}>
        <Card
          className={`
            group relative overflow-hidden 
            bg-card/80 backdrop-blur-xl border-border/60 
            rounded-2xl transition-all duration-300 
            hover:shadow-[var(--shadow-xl)] hover:bg-card/90
            theme-transition
            ${isOutOfStock ? 'opacity-50' : ''}
          `}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Image Container with Apple-like framing */}
          <div className="relative aspect-[4/5] overflow-hidden bg-transparent p-6">
            <div className="relative w-full h-full mix-blend-normal transform transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105">
              <Image
                src={image || '/placeholder.jpg'}
                alt={name}
                fill
                className="object-contain drop-shadow-xl"
              />
            </div>

            {/* Badges - Top Left */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
              {hasDiscount && (
                <Badge className="bg-primary text-primary-foreground border-0 shadow-lg px-2.5 py-1 text-xs font-semibold tracking-wide">
                  SAVE {discountPercent}%
                </Badge>
              )}
              {isOutOfStock && (
                <Badge className="bg-muted text-muted-foreground border border-border px-2.5 py-1 box-border backdrop-blur-md">
                  Sold Out
                </Badge>
              )}
              {stock > 0 && stock <= 5 && !isOutOfStock && (
                <Badge className="bg-amber-500/20 text-amber-500 border border-amber-500/30 px-2.5 py-1 text-xs">
                  Only {stock} Left
                </Badge>
              )}
            </div>

            {/* Wishlist Button - Top Right */}
            <button
              className={`
                absolute top-4 right-4 h-9 w-9 rounded-full 
                bg-card/50 backdrop-blur-xl border border-border 
                flex items-center justify-center 
                transition-all duration-500 ease-out z-10 
                ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}
                ${isWishlisted ? 'text-red-500 bg-red-500/10 border-red-500/30' : 'text-muted-foreground hover:text-red-500 hover:bg-red-500/5 hover:border-red-500/30'}
              `}
              onClick={handleWishlist}
            >
              <Heart className={`w-4 h-4 transition-transform duration-200 ${isWishlisted ? 'fill-red-500 scale-110' : ''}`} />
            </button>
          </div>

          {/* Content */}
          <div className="p-5 pt-0 flex flex-col gap-3">
            {/* Category & Rating Row */}
            <div className="flex items-center justify-between">
              {category && (
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">
                  {category}
                </p>
              )}
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="text-xs font-medium text-foreground">
                  {rating?.toFixed(1) || '0.0'}
                </span>
              </div>
            </div>

            {/* Name */}
            <h3 className="text-base font-medium text-foreground line-clamp-1 leading-snug group-hover:text-primary transition-colors duration-300">
              {name}
            </h3>

            {/* Price & Add to Cart Bottom Row */}
            <div className="flex items-center justify-between mt-1">
              <div className="flex flex-col">
                {hasDiscount ? (
                  <>
                    <span className="text-lg font-semibold text-foreground tracking-tight">
                      {formatCurrency(discountedPrice)}
                    </span>
                    <span className="text-[11px] text-muted-foreground line-through tracking-wide">
                      {formatCurrency(price)}
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-semibold text-foreground tracking-tight">
                    {formatCurrency(price)}
                  </span>
                )}
              </div>

              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  variant="default"
                  size="icon"
                  className={`
                    h-10 w-10 rounded-full shadow-lg transition-all duration-300 
                    ${isHovered 
                      ? 'bg-primary text-primary-foreground scale-100' 
                      : 'bg-card text-foreground border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary'
                    }
                  `}
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                >
                  <ShoppingBag className="w-4 h-4" />
                </Button>
              </motion.div>
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  )
}

export default ProductCard
