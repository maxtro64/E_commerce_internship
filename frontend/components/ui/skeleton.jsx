'use client'
import { cn } from '@/lib/utils'

export function Skeleton({ className }) {
  return (
    <div className={cn('animate-pulse rounded-md bg-surface', className)} />
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-card border border-border/60 rounded-xl overflow-hidden">
      <div className="aspect-square skeleton-shimmer relative">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
      </div>
      <div className="p-4 space-y-3">
        <div className="h-3 w-20 skeleton rounded" />
        <div className="h-4 w-full skeleton-shimmer rounded" />
        <div className="h-4 w-3/4 skeleton-shimmer rounded" />
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="w-4 h-4 skeleton rounded-full" />
          ))}
        </div>
        <div className="h-6 w-24 skeleton-shimmer rounded" />
      </div>
    </div>
  )
}

export function CategoryCardSkeleton() {
  return (
    <div className="bg-card border border-border/60 rounded-xl p-6">
      <div className="w-12 h-12 skeleton rounded-xl mb-4" />
      <div className="h-4 w-24 skeleton-shimmer rounded mb-2" />
      <div className="h-3 w-16 skeleton rounded" />
    </div>
  )
}

export function CartItemSkeleton() {
  return (
    <div className="flex gap-4 p-4 border-b border-border">
      <div className="w-20 h-20 skeleton rounded-lg" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 skeleton-shimmer rounded" />
        <div className="h-3 w-1/2 skeleton rounded" />
        <div className="h-6 w-20 skeleton-shimmer rounded" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function TableRowSkeleton({ columns = 5 }) {
  return (
    <tr className="border-b border-border">
      {Array.from({ length: columns }).map((_, i) => (
        <td key={i} className="py-4 px-4">
          <div className="h-4 skeleton-shimmer rounded" style={{ width: `${Math.random() * 40 + 60}%` }} />
        </td>
      ))}
    </tr>
  )
}

export function StatsCardSkeleton() {
  return (
    <div className="bg-card border border-border/60 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 skeleton rounded-xl" />
        <div className="h-8 w-20 skeleton-shimmer rounded" />
      </div>
      <div className="h-4 w-24 skeleton rounded mb-2" />
      <div className="h-3 w-32 skeleton rounded" />
    </div>
  )
}

export function ButtonSkeleton({ className = '' }) {
  return <div className={`h-10 skeleton rounded-lg ${className}`} />
}

export function InputSkeleton() {
  return <div className="h-10 skeleton rounded-lg" />
}

export function AvatarSkeleton({ size = 'md' }) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }
  return <div className={`${sizes[size]} skeleton rounded-full`} />
}

export function BadgeSkeleton() {
  return <div className="h-5 w-16 skeleton rounded-full" />
}

export function CardSkeleton() {
  return (
    <div className="bg-card border border-border/60 rounded-xl p-6 space-y-4">
      <div className="flex items-center gap-4">
        <AvatarSkeleton size="lg" />
        <div className="space-y-2 flex-1">
          <div className="h-4 w-32 skeleton-shimmer rounded" />
          <div className="h-3 w-24 skeleton rounded" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 w-full skeleton rounded" />
        <div className="h-3 w-5/6 skeleton rounded" />
        <div className="h-3 w-4/6 skeleton rounded" />
      </div>
    </div>
  )
}