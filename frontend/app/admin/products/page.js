'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Search, Filter, MoreHorizontal, Edit, Trash2, ExternalLink, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { productsAPI } from '@/lib/api'
import { formatCurrency } from '@/lib/utils'
import { useToast } from '@/components/toast/Toast'

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const { success, error: toastError } = useToast()

  const fetchProducts = async () => {
    try {
      setIsLoading(true)
      const res = await productsAPI.getAll({ pageSize: 50 })
      // Backend returns ProductListDto: { products: [], totalCount: 0, ... }
      const data = res.data?.products || res.products || (Array.isArray(res.data) ? res.data : [])
      setProducts(data)
    } catch (err) {
      console.error('Failed to fetch products:', err)
      toastError('Failed to load products')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return

    try {
      await productsAPI.delete(id)
      success('Product deleted successfully')
      setProducts(products.filter(p => p.id !== id && p._id !== id))
    } catch (err) {
      toastError('Failed to delete product')
    }
  }

  const filteredProducts = products.filter(product => 
    product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Products</h1>
          <p className="text-sm text-neutral-400 mt-1">Manage your storefront inventory and stock levels.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl" asChild>
          <Link href="/admin/products/new">
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </Link>
        </Button>
      </div>

      <Card className="bg-white/[0.02] border-white/5 rounded-2xl overflow-hidden">
        <CardContent className="p-0">
          {/* Filters Bar */}
          <div className="p-4 border-b border-white/5 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <Input 
                placeholder="Search products..." 
                className="pl-10 bg-white/5 border-white/10 rounded-xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="border-white/10 text-neutral-400 hover:bg-white/5 rounded-xl">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-white/[0.01] border-b border-white/5">
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Product</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider">Stock</th>
                  <th className="px-6 py-4 text-[12px] font-semibold text-neutral-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-10 w-40 bg-white/5 rounded" /></td>
                      <td className="px-6 py-4"><div className="h-6 w-20 bg-white/5 rounded" /></td>
                      <td className="px-6 py-4"><div className="h-6 w-16 bg-white/5 rounded" /></td>
                      <td className="px-6 py-4"><div className="h-6 w-12 bg-white/5 rounded" /></td>
                      <td className="px-6 py-4"><div className="h-8 w-8 bg-white/5 rounded ml-auto" /></td>
                    </tr>
                  ))
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Package className="w-10 h-10 text-neutral-600" />
                        <p className="text-neutral-400">No products found</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr key={product.id || product._id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 overflow-hidden flex-shrink-0">
                            {product.image ? (
                              <img src={product.image} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="w-4 h-4 text-neutral-600" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-white truncate">{product.name}</p>
                            <p className="text-[12px] text-neutral-500 truncate mt-0.5">ID: {product.id || product._id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge className="bg-white/5 text-neutral-400 border-white/10 hover:bg-white/5 font-medium rounded-lg">
                          {product.category || 'Uncategorized'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-white">{formatCurrency(product.price)}</p>
                        {product.discountedPrice && (
                          <p className="text-[11px] text-emerald-400">-{Math.round((1 - product.discountedPrice/product.price)*100)}% off</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${product.stock > 10 ? 'bg-emerald-500' : product.stock > 0 ? 'bg-amber-500' : 'bg-rose-500'}`} />
                          <span className="text-sm text-neutral-300 font-medium">{product.stock || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10" asChild>
                            <Link href={`/product/${product.id || product._id}`} target="_blank">
                              <ExternalLink className="w-4 h-4 text-neutral-400" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-white/10" asChild>
                            <Link href={`/admin/products/edit/${product.id || product._id}`}>
                              <Edit className="w-4 h-4 text-neutral-400" />
                            </Link>
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 hover:bg-rose-500/10 hover:text-rose-400"
                            onClick={() => handleDelete(product.id || product._id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
