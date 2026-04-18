'use client'

import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SORT_OPTIONS, PRICE_RANGES } from '@/lib/constants'
import { Loader2 } from 'lucide-react'
import { productsAPI, categoriesAPI } from '@/lib/api'

const ProductGrid = lazy(() => import('@/components/products/ProductGrid'))
const ProductFilters = lazy(() => import('@/components/products/ProductFilters'))

const ProductsContent = () => {
  const searchParams = useSearchParams()
  
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [categories, setCategories] = useState([])
  
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    priceRange: 'all',
    rating: 'all',
    search: '',
  })
  
  const [sortValue, setSortValue] = useState('newest')
  
  // Sync URL search params to filters state (Handles "Tab click" reset)
  useEffect(() => {
    const categoryQuery = searchParams.get('category') || ''
    const searchQuery = searchParams.get('search') || ''
    
    console.log('[ProductsPage] searchParams changed:', { categoryQuery, searchQuery })
    
    setFilters(prev => ({
      ...prev,
      category: categoryQuery,
      search: searchQuery
    }))
  }, [searchParams])
  
  // Debugging: Log filter changes

  // Fetch real categories from backend on mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await categoriesAPI.getAll()
        const data = res?.data || (Array.isArray(res) ? res : [])
        setCategories(data)
        console.log('[ProductsPage] Categories loaded:', data.length)
      } catch (err) {
        console.error('Failed to load categories:', err)
      }
    }
    loadCategories()
  }, [])

  // STEP 3 & 4: Unified Product Fetching (Server-Side Filtering)
  const fetchProducts = async () => {
    console.log('[ProductsPage] fetchProducts triggered with:', { filters, sortValue })
    try {
      setIsLoading(true)
      
      // Map frontend filters to backend API parameters
      const params = {
        pageSize: 100, // For demo, we still get plenty but filter server-side
        search: filters.search || undefined,
        sortBy: sortValue === 'price-low' || sortValue === 'price-high' ? 'price' : sortValue,
        sortOrder: sortValue === 'price-high' ? 'desc' : 'asc',
      }

      // Map Category Name (string) to ID (int) if selected
      if (filters.category) {
        const cat = categories.find(c => c.id.toString() === filters.category.toString() || c.name === filters.category)
        if (cat) {
          params.categoryId = cat.id
        }
      }

      // Map Price Ranges
      if (filters.priceRange && filters.priceRange !== 'all') {
        const range = PRICE_RANGES.find(r => r.id === filters.priceRange)
        if (range) {
          params.minPrice = range.min
          params.maxPrice = range.max !== Infinity ? range.max : undefined
        }
      }

      // Map Rating
      if (filters.rating && filters.rating !== 'all') {
        params.minRating = parseFloat(filters.rating.replace('+', ''))
      }

      const response = await productsAPI.getAll(params)
      console.log('[ProductsPage] API Response received:', response)
      
      const productsList = response?.data?.products || response?.products || (Array.isArray(response?.data) ? response.data : []);
      
      const mappedProducts = productsList.map(p => ({
        id: p.id,
        _id: p.id,
        name: p.name,
        image: p.imageUrl || '/placeholder.jpg',
        price: p.price,
        discountedPrice: p.originalPrice && p.originalPrice > p.price ? p.price : null,
        rating: p.rating || 0,
        reviewCount: p.reviewCount || 0,
        stock: p.stockQuantity || 0,
        category: p.categoryName || 'General',
        description: p.description
      }))

      // Standardize discounting logic
      mappedProducts.forEach(mp => {
        const rawP = productsList.find(b => b.id === mp.id);
        if (rawP?.originalPrice && rawP.originalPrice > rawP.price) {
           mp.originalPriceDisplay = rawP.originalPrice;
           mp.priceValue = rawP.price;
        }
      });

      setProducts(mappedProducts)
      console.log('[ProductsPage] State updated with', mappedProducts.length, 'products')
    } catch (error) {
      console.error('[ProductsPage] Failed to fetch products:', error)
      setProducts([])
    } finally {
      setIsLoading(false)
    }
  }

  // Trigger fetch on filter/sort change
  useEffect(() => {
    fetchProducts()
  }, [filters, sortValue, categories]) // Re-run when filters, sort, or categories list (for mapping) changes

  const handleClearFilters = () => {
    console.log('[ProductsPage] Clearing filters...')
    setFilters({
      category: '',
      priceRange: 'all',
      rating: 'all',
      search: '',
    })
    setSortValue('newest')
  }
  
  return (
    <div className="min-h-screen py-8 md:py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-3 tracking-tight">
            All Products
          </h1>
          <p className="text-muted-foreground font-medium">
            {products.length} products found
          </p>
        </div>
        
        {/* Main Content */}
        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters */}
          <Suspense fallback={<div className="w-64 h-96 bg-muted animate-pulse rounded-lg" />}>
            <ProductFilters
              filters={filters}
              onFilterChange={setFilters}
              onSortChange={setSortValue}
              sortValue={sortValue}
              onClearFilters={handleClearFilters}
            />
          </Suspense>
          
          {/* Products Grid */}
          <div className="flex-1">
            {/* Desktop Sort */}
            <div className="hidden md:flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground font-medium">
                Showing {products.length} products
              </p>
              <Select value={sortValue} onValueChange={setSortValue}>
                <SelectTrigger className="w-[200px] bg-card border-border">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Grid */}
            <Suspense fallback={<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-80 bg-muted animate-pulse rounded-2xl" />
              ))}
            </div>}>
              <ProductGrid
                products={products}
                isLoading={isLoading}
                columns={4}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}

const LoadingFallback = () => (
  <div className="min-h-screen py-8 md:py-12 flex items-center justify-center">
    <Loader2 className="w-8 h-8 animate-spin text-primary" />
  </div>
)

const ProductsPage = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <ProductsContent />
    </Suspense>
  )
}

export default ProductsPage
