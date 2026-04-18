'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { 
  Save, 
  ArrowLeft, 
  Image as ImageIcon, 
  Loader2, 
  Package, 
  CheckCircle2,
  Tag,
  DollarSign,
  Layers,
  FileText,
  AlertCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { productsAPI, categoriesAPI } from '@/lib/api'
import { useToast } from '@/components/toast/Toast'

export default function EditProductPage() {
  const router = useRouter()
  const params = useParams()
  const productId = params.id
  
  const { success, error: toastError } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [categories, setCategories] = useState([])
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountedPrice: '',
    stock: '',
    category: '',
    image: '',
    isFeatured: false
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        const [productRes, categoriesRes] = await Promise.all([
          productsAPI.getById(productId),
          categoriesAPI.getAll()
        ])
        
        const product = productRes.data || productRes
        setFormData({
          name: product.name || '',
          description: product.description || '',
          price: product.price || '',
          discountedPrice: product.discountedPrice || '',
          stock: product.stock || 0,
          category: product.category || '',
          image: product.image || '',
          isFeatured: product.isFeatured || false
        })
        
        setCategories(categoriesRes.data || [])
      } catch (err) {
        console.error('Failed to fetch data:', err)
        toastError('Failed to load product details')
      } finally {
        setIsLoading(false)
      }
    }
    
    if (productId) {
      fetchData()
    }
  }, [productId])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleCategoryChange = (value) => {
    setFormData(prev => ({ ...prev, category: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.price || !formData.category) {
      toastError('Please fill in Name, Price, and Category')
      return
    }

    try {
      setIsSubmitting(true)
      
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        discountedPrice: formData.discountedPrice ? parseFloat(formData.discountedPrice) : null,
        stock: parseInt(formData.stock) || 0
      }

      await productsAPI.update(productId, payload)
      success('Product updated successfully')
      router.push('/admin/products')
    } catch (err) {
      console.error('Failed to update product:', err)
      toastError(err.response?.data?.message || 'Failed to update product')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
        <p className="text-neutral-400 font-medium">Loading product details...</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="rounded-xl border border-white/5 bg-white/5 hover:bg-white/10" asChild>
          <Link href="/admin/products">
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Edit Product</h1>
          <p className="text-sm text-neutral-400">Modify the details of your listed product.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: General Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-white/[0.02] border-white/10 rounded-3xl overflow-hidden p-2">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                Product Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-300 ml-1">Product Name</label>
                <Input 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. iPhone 15 Pro Max" 
                  className="bg-white/5 border-white/10 h-12 rounded-xl focus:ring-blue-500/20"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-300 ml-1">Description</label>
                <Textarea 
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell buyers about your product..." 
                  className="bg-white/5 border-white/10 min-h-[160px] rounded-xl focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-neutral-300 ml-1">Base Price ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <Input 
                      name="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="0.00" 
                      className="pl-10 bg-white/5 border-white/10 h-12 rounded-xl focus:ring-blue-500/20"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-neutral-300 ml-1">Discount Price ($)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <Input 
                      name="discountedPrice"
                      type="number"
                      step="0.01"
                      value={formData.discountedPrice}
                      onChange={handleChange}
                      placeholder="0.00" 
                      className="pl-10 bg-white/5 border-white/10 h-12 rounded-xl focus:ring-blue-500/20"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/[0.02] border-white/10 rounded-3xl overflow-hidden p-2">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-blue-400" />
                Product Image
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-300 ml-1">Image URL</label>
                <Input 
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://images.unsplash.com/..." 
                  className="bg-white/5 border-white/10 h-12 rounded-xl focus:ring-blue-500/20"
                />
              </div>
              {formData.image && (
                <div className="aspect-video relative rounded-2xl overflow-hidden border border-white/10 bg-black/40">
                  <img 
                    src={formData.image} 
                    alt="Preview" 
                    className="w-full h-full object-contain"
                    onError={(e) => e.target.src = 'https://placehold.co/600x400/000000/FFFFFF?text=Invalid+Image+URL'}
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Inventory & Status */}
        <div className="space-y-6">
          <Card className="bg-white/[0.02] border-white/10 rounded-3xl overflow-hidden p-2">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-400" />
                Inventory
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-300 ml-1">Category</label>
                <Select onValueChange={handleCategoryChange} value={formData.category}>
                  <SelectTrigger className="bg-white/5 border-white/10 h-12 rounded-xl text-white">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1a1a1a] border-white/10 text-white rounded-xl">
                    {categories.map((cat) => (
                      <SelectItem key={cat.id || cat.name} value={cat.name} className="hover:bg-white/10">
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-neutral-300 ml-1">Stock Count</label>
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <Input 
                    name="stock"
                    type="number"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="0" 
                    className="pl-10 bg-white/5 border-white/10 h-12 rounded-xl focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-white/5">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox"
                    name="isFeatured"
                    checked={formData.isFeatured}
                    onChange={handleChange}
                    className="w-5 h-5 rounded-md border-white/20 bg-white/5 text-blue-500 focus:ring-0 focus:ring-offset-0 transition-all"
                  />
                  <div>
                    <p className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors">Featured Product</p>
                    <p className="text-[11px] text-neutral-500">Show this product on the homepage</p>
                  </div>
                </label>
              </div>
            </CardContent>
          </Card>

          <Button 
            type="submit" 
            className="w-full h-14 bg-blue-600 hover:bg-blue-500 text-white text-base font-semibold rounded-2xl shadow-[0_4px_20px_rgba(37,99,235,0.3)] transition-all"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="w-5 h-5 mr-2" />
                Update Product
              </>
            )}
          </Button>

          <Button 
            type="button"
            variant="ghost"
            className="w-full text-neutral-400 hover:text-white"
            onClick={() => router.push('/admin/products')}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
