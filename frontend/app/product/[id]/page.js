'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Star, Heart, Share2, Truck, Shield, ArrowLeft, Minus, Plus, ShoppingCart, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import ProductGrid from '@/components/products/ProductGrid'
import { useCart } from '@/hooks/useCart'
import useWishlistStore from '@/store/wishlistStore'
import { productsAPI } from '@/lib/api'
import { formatCurrency, calculateDiscount } from '@/lib/utils'

const MOCK_REVIEWS = [
  {
    id: '1',
    user: 'Alex Thompson',
    rating: 5,
    date: '2024-01-15',
    title: 'Best laptop I have ever owned',
    content: 'This MacBook Pro is absolutely incredible. The M3 Max chip handles everything I throw at it without breaking a sweat. Video editing in 8K is smooth, and the battery life is amazing.',
  },
  {
    id: '2',
    user: 'Sarah Chen',
    rating: 5,
    date: '2024-01-10',
    title: 'Worth every penny',
    content: 'As a software developer, I needed a machine that could handle multiple VMs, containers, and heavy compiles. This laptop delivers everything I need and more.',
  },
  {
    id: '3',
    user: 'Michael Roberts',
    rating: 4,
    date: '2024-01-05',
    title: 'Great performance but expensive',
    content: 'The performance is unmatched, no doubt about that. My only complaint is the price, but if you need this kind of power, you will not find it anywhere else.',
  },
]

const MOCK_RELATED_PRODUCTS = [] // Simplified for now since we don't have an endpoint for related strictly, we could fetch from category

const ProductDetailPage = () => {
  const params = useParams()
  const [product, setProduct] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const { addItem } = useCart()
  const { toggleItem, isInWishlist } = useWishlistStore()
  const isWishlisted = product ? isInWishlist(product._id) : false;
  
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (!params?.id) return;
        setIsLoading(true)
        const data = await productsAPI.getById(params.id)
        
        const backendProduct = data.data || data;
        
        // Map backend properties to the expected UI properties
        const mappedProduct = {
          _id: backendProduct.id,
          name: backendProduct.name,
          image: backendProduct.imageUrl || '/placeholder.jpg',
          images: backendProduct.imageUrl ? [backendProduct.imageUrl] : ['/placeholder.jpg'],
          price: backendProduct.price,
          discountedPrice: backendProduct.originalPrice && backendProduct.originalPrice > backendProduct.price ? backendProduct.price : null,
          rating: backendProduct.rating || 0,
          reviewCount: backendProduct.reviewCount || 0,
          stock: backendProduct.stockQuantity || 0,
          category: backendProduct.categoryName || 'General',
          description: backendProduct.description || 'No description available.',
          specs: {
            'Category': backendProduct.categoryName || 'General',
          },
          features: [
            'Premium Quality',
            '100% Authentic',
            'Fast Delivery'
          ],
        }
        
        // if originalPrice was provided and it's greater than price, price is discounted price
        if (backendProduct.originalPrice && backendProduct.originalPrice > backendProduct.price) {
          mappedProduct.price = backendProduct.originalPrice;
          mappedProduct.discountedPrice = backendProduct.price;
        }

        setProduct(mappedProduct)
      } catch (error) {
        console.error('Failed to fetch product:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    fetchProduct()
  }, [params?.id])
  
  const handleAddToCart = () => {
    if (product) addItem(product, quantity)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen py-8 md:py-12 flex items-center justify-center">
         <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen py-8 md:py-12 flex items-center justify-center flex-col">
         <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
         <Button asChild><Link href="/products">Browse All Products</Link></Button>
      </div>
    )
  }

  const hasDiscount = product.discountedPrice && product.discountedPrice < product.price
  const discountPercent = hasDiscount ? calculateDiscount(product.price, product.discountedPrice) : 0
  
  return (
    <div className="min-h-screen py-8 md:py-12">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <Button variant="ghost" className="mb-6" asChild>
          <Link href="/products">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Link>
        </Button>
        
        {/* Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface border border-border">
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
              {hasDiscount && (
                <Badge variant="default" className="absolute top-4 left-4 bg-red-600">
                  -{discountPercent}%
                </Badge>
              )}
            </div>
            
            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    selectedImage === index
                      ? 'border-primary'
                      : 'border-border hover:border-muted'
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
          
          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p className="text-sm text-primary uppercase tracking-wider mb-2">
                {product.category}
              </p>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {product.name}
              </h1>
              
              {/* Rating */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(product.rating)
                          ? 'fill-yellow-500 text-yellow-500'
                          : 'text-muted'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-foreground font-medium">{product.rating}</span>
                <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
              </div>
            </div>
            
            {/* Price */}
            <div className="space-y-1">
              {hasDiscount ? (
                <>
                  <div className="flex items-baseline space-x-3">
                    <span className="text-4xl font-bold text-primary">
                      {formatCurrency(product.discountedPrice)}
                    </span>
                    <span className="text-2xl text-muted-foreground line-through">
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                  <p className="text-sm text-green-500">
                    You save {formatCurrency(product.price - product.discountedPrice)} ({discountPercent}%)
                  </p>
                </>
              ) : (
                <span className="text-4xl font-bold text-foreground">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>
            
            <Separator />
            
            {/* Description */}
            <p className="text-muted-foreground leading-relaxed">
              {product.description}
            </p>
            
            {/* Stock Status */}
            <div className="flex items-center space-x-2">
              {product.stock > 0 ? (
                <>
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-sm text-green-500 font-medium">
                    In Stock ({product.stock} available)
                  </span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-sm text-red-500 font-medium">Out of Stock</span>
                </>
              )}
            </div>
            
            {/* Quantity Selector */}
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">Quantity:</span>
              <div className="flex items-center border border-border rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-r-none"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 rounded-l-none"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="flex-1"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Add to Cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                className={isWishlisted ? 'text-red-500 border-red-500' : ''}
                onClick={() => {
                  if (product) {
                    toggleItem(product)
                  }
                }}
              >
                <Heart className={`w-5 h-5 mr-2 ${isWishlisted ? 'fill-current' : ''}`} />
                {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
              </Button>
              <Button size="lg" variant="outline">
                <Share2 className="w-5 h-5" />
              </Button>
            </div>
            
            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              <div className="flex items-center space-x-3 p-4 rounded-lg bg-surface">
                <Truck className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">Free Shipping</p>
                  <p className="text-xs text-muted-foreground">On orders over $50</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 rounded-lg bg-surface">
                <Shield className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">2 Year Warranty</p>
                  <p className="text-xs text-muted-foreground">Manufacturer warranty</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Product Details Tabs */}
        <div className="mb-16">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="w-full justify-start border-b border-border rounded-none bg-transparent h-auto p-0">
              <TabsTrigger
                value="description"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
              >
                Description
              </TabsTrigger>
              <TabsTrigger
                value="specifications"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
              >
                Specifications
              </TabsTrigger>
              <TabsTrigger
                value="reviews"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
              >
                Reviews ({product.reviewCount})
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="description" className="mt-6">
              <Card className="bg-card border-border p-6">
                <p className="text-muted-foreground leading-relaxed mb-6">
                  {product.description}
                </p>
                <h3 className="text-lg font-semibold text-foreground mb-4">Key Features</h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {product.features.map((feature, index) => (
                    <li key={index} className="flex items-start space-x-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </TabsContent>
            
            <TabsContent value="specifications" className="mt-6">
              <Card className="bg-card border-border p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(product.specs).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-3 border-b border-border last:border-0">
                      <span className="text-muted-foreground">{key}</span>
                      <span className="text-foreground font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>
            
            <TabsContent value="reviews" className="mt-6">
              <div className="space-y-6">
                {MOCK_REVIEWS.map((review) => (
                  <Card key={review.id} className="bg-card border-border p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-medium text-foreground">{review.title}</h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating
                                    ? 'fill-yellow-500 text-yellow-500'
                                    : 'text-muted'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-muted-foreground">{review.user}</span>
                          <span className="text-sm text-muted-foreground">
                            {new Date(review.date).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-muted-foreground">{review.content}</p>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Related Products */}
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">
            Related Products
          </h2>
          <ProductGrid products={MOCK_RELATED_PRODUCTS} isLoading={false} columns={4} />
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage
