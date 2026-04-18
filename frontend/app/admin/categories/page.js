'use client'

import { useState, useEffect } from 'react'
import { Plus, Search, Tag, Edit, Trash2, Loader2, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { categoriesAPI } from '@/lib/api'
import { useToast } from '@/components/toast/Toast'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [newCategoryName, setNewCategoryName] = useState('')
  const { success, error: toastError } = useToast()

  const fetchCategories = async () => {
    try {
      setIsLoading(true)
      const res = await categoriesAPI.getAll()
      setCategories(res.data || [])
    } catch (err) {
      console.error('Failed to fetch categories:', err)
      toastError('Failed to load categories')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleAddCategory = async (e) => {
    e.preventDefault()
    if (!newCategoryName.trim()) return

    try {
      setIsSubmitting(true)
      await categoriesAPI.create({ name: newCategoryName })
      success('Category added successfully')
      setNewCategoryName('')
      fetchCategories()
    } catch (err) {
      toastError(err.response?.data?.message || 'Failed to add category')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure? Products in this category might lose their link.')) return

    try {
      await categoriesAPI.delete(id)
      success('Category deleted')
      setCategories(categories.filter(c => c.id !== id))
    } catch (err) {
      toastError('Failed to delete category')
    }
  }

  const filteredCategories = categories.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Product Categories</h1>
          <p className="text-sm text-neutral-400 mt-1">Organize your products into logical groups for better discoverability.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Category Form */}
        <Card className="bg-white/[0.02] border-white/10 rounded-2xl h-fit">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-400" />
              Add New Category
            </h2>
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-400">Category Name</label>
                <Input 
                  placeholder="e.g. Smartwatches" 
                  className="bg-white/5 border-white/10 rounded-xl"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
              </div>
              <Button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-11"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Category'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Categories List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <Input 
              placeholder="Search categories..." 
              className="pl-10 bg-white/5 border-white/10 rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Card className="bg-white/[0.02] border-white/5 rounded-2xl overflow-hidden">
            <div className="divide-y divide-white/5">
              {isLoading ? (
                Array(4).fill(0).map((_, i) => (
                  <div key={i} className="p-6 animate-pulse bg-white/5 mb-1" />
                ))
              ) : filteredCategories.length === 0 ? (
                <div className="p-20 text-center text-neutral-500">No categories found</div>
              ) : (
                filteredCategories.map((cat) => (
                  <div key={cat.id} className="p-5 flex items-center justify-between hover:bg-white/[0.01] transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                        <Tag className="w-4 h-4 text-blue-400" />
                      </div>
                      <div>
                        <p className="font-semibold text-white">{cat.name}</p>
                        <p className="text-[12px] text-neutral-500">
                           {/* We don't have product count per category in standard DTO, so we show ID */}
                           ID: {cat.id}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-9 w-9 hover:bg-rose-500/10 hover:text-rose-400" onClick={() => handleDelete(cat.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
