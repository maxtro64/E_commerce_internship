'use client'

import React, { useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CATEGORIES, PRICE_RANGES, RATING_FILTERS, SORT_OPTIONS } from '@/lib/constants'

const ProductFilters = ({
  filters,
  onFilterChange,
  onSortChange,
  sortValue,
  onClearFilters,
}) => {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false)
  
  const activeFiltersCount = [
    filters.category,
    filters.priceRange !== 'all',
    filters.rating !== 'all',
    filters.search,
  ].filter(Boolean).length
  
  const handleCategoryChange = (categoryId) => {
    onFilterChange({
      ...filters,
      category: filters.category === categoryId ? '' : categoryId,
    })
  }
  
  const handlePriceChange = (priceId) => {
    onFilterChange({
      ...filters,
      priceRange: filters.priceRange === priceId ? 'all' : priceId,
    })
  }
  
  const handleRatingChange = (ratingId) => {
    onFilterChange({
      ...filters,
      rating: filters.rating === ratingId ? 'all' : ratingId,
    })
  }
  
  const FiltersContent = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-4">Search</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search products..."
            className="pl-10 bg-card border-border focus:ring-primary/20"
            value={filters.search || ''}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
          />
        </div>
      </div>
      
      {/* Categories */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-4">Categories</h3>
        <div className="space-y-3">
          {CATEGORIES.map((category) => (
            <label
              key={category.id}
              className="flex items-center space-x-3 cursor-pointer group"
            >
              <Checkbox
                checked={filters.category === category.id}
                onCheckedChange={() => handleCategoryChange(category.id)}
                className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors font-medium">
                {category.name}
              </span>
            </label>
          ))}
        </div>
      </div>
      
      {/* Price Range */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-4">Price Range</h3>
        <div className="space-y-3">
          {PRICE_RANGES.map((range) => (
            <label
              key={range.id}
              className="flex items-center space-x-3 cursor-pointer group"
            >
              <Checkbox
                checked={filters.priceRange === range.id}
                onCheckedChange={() => handlePriceChange(range.id)}
                className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors font-medium">
                {range.label}
              </span>
            </label>
          ))}
        </div>
      </div>
      
      {/* Rating */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-4">Rating</h3>
        <div className="space-y-3">
          {RATING_FILTERS.map((rating) => (
            <label
              key={rating.id}
              className="flex items-center space-x-3 cursor-pointer group"
            >
              <Checkbox
                checked={filters.rating === rating.id}
                onCheckedChange={() => handleRatingChange(rating.id)}
                className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors font-medium">
                {rating.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  )
  
  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="md:hidden flex items-center justify-between mb-4">
        <Button
          variant="outline"
          onClick={() => setIsMobileFiltersOpen(true)}
          className="flex items-center space-x-2"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {activeFiltersCount > 0 && (
            <Badge variant="default" className="ml-1">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>
        
        <Select value={sortValue} onValueChange={onSortChange}>
          <SelectTrigger className="w-[180px]">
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
      
      {/* Desktop Filters */}
      <div className="hidden md:block w-64 flex-shrink-0 animate-fade-in">
        <div className="sticky top-24">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-foreground tracking-tight">Filters</h2>
            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClearFilters}
                className="text-[12px] font-bold uppercase tracking-wider text-primary hover:bg-primary/5 rounded-lg h-8 px-2"
              >
                Clear all
              </Button>
            )}
          </div>
          <FiltersContent />
        </div>
      </div>
      
      {/* Mobile Filters Slide-over */}
      {isMobileFiltersOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsMobileFiltersOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-80 max-w-full bg-surface border-l border-border p-6 overflow-y-auto animate-slide-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">Filters</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileFiltersOpen(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            <FiltersContent />
            <div className="mt-6 pt-6 border-t border-border">
              <Button
                className="w-full"
                onClick={() => setIsMobileFiltersOpen(false)}
              >
                Show Results
              </Button>
              {activeFiltersCount > 0 && (
                <Button
                  variant="ghost"
                  className="w-full mt-2"
                  onClick={() => {
                    onClearFilters()
                    setIsMobileFiltersOpen(false)
                  }}
                >
                  Clear All
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ProductFilters
