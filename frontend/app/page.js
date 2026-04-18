'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ArrowRight, Laptop, Smartphone, Headphones as HeadphonesIcon, Camera, Gamepad2, Tv, Watch, Tablet, Sparkles, ChevronRight, Truck, RefreshCcw as RefreshCcwIcon, Shield as ShieldIcon, Headphones as SupportIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import ProductGrid from '@/components/products/ProductGrid'
import { CATEGORIES } from '@/lib/constants'
import { productsAPI } from '@/lib/api'
import { useEffect } from 'react'

const CATEGORY_ICONS = {
  'Laptops': Laptop,
  'Smartphones': Smartphone,
  'Headphones': HeadphonesIcon,
  'Smart Watches': Watch,
  'Gaming Accessories': Gamepad2,
  'Cameras': Camera,
  'Monitors': Tv,
  'Computer Accessories': Laptop,
}

const FEATURE_CARDS = [
  {
    icon: Truck,
    title: 'Free Express Shipping',
    description: 'On all orders over $50. Tracked everywhere.',
  },
  {
    icon: RefreshCcwIcon,
    title: 'Hassle-free Returns',
    description: '30-day return policy. No questions asked.',
  },
  {
    icon: ShieldIcon,
    title: 'Secure Payments',
    description: 'Encrypted via bank-grade technology.',
  },
  {
    icon: SupportIcon,
    title: '24/7 Expert Support',
    description: 'Get help from real people, round the clock.',
  },
]

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        setIsLoading(true)
        const response = await productsAPI.getFeatured()
        
        // Extract products from ApiResponse
        const productsList = response?.data || (Array.isArray(response) ? response : []);

        // Map products from backend structure to UI structure
        const mappedProducts = productsList.map(p => ({
          _id: p.id,
          name: p.name,
          image: p.imageUrl || '/placeholder.jpg',
          price: p.price,
          discountedPrice: p.originalPrice && p.originalPrice > p.price ? p.price : null,
          rating: p.rating || 0,
          reviewCount: p.reviewCount || 0,
          stock: p.stockQuantity || 0,
          category: p.categoryName || 'General',
        }))

        setFeaturedProducts(mappedProducts)
      } catch (error) {
        console.error('Failed to fetch featured products:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchFeatured()
  }, [])

  return (
    <div className="min-h-screen bg-background selection:bg-primary/30 overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[100vh] flex items-center pt-20">
        {/* Apple-style background with theme-safe gradients */}
        <div className="absolute inset-0 bg-gradient-to-b from-background to-background">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="absolute inset-x-0 -top-40 right-0 left-[20%] h-[1000px] w-full rounded-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/20 via-primary/5 to-transparent blur-[80px]" 
          />
        </div>

        {/* Delicate grid line overlay - theme safe */}
        <div className="absolute inset-0 opacity-[0.015] dark:opacity-[0.015]">
          <div className="absolute inset-0"
style={{
              backgroundImage: 'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
              backgroundSize: '80px 80px',
            }}
          />
        </div>

        <div className="container mx-auto px-4 md:px-8 relative z-10 w-full">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            {/* Left Content */}
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: { staggerChildren: 0.15, delayChildren: 0.2 }
                }
              }}
              className="space-y-10 max-w-2xl"
            >
              <motion.div 
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } } }}
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-card/80 backdrop-blur-md border border-border shadow-lg"
              >
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-[13px] font-semibold tracking-wide text-foreground uppercase">
                  New Collection Unveiled
                </span>
              </motion.div>

              <motion.h1 
                variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80 } } }}
                className="text-5xl md:text-6xl lg:text-7xl xl:text-[5rem] font-bold text-foreground leading-[1.05] tracking-tight"
              >
                Design that
                <span className="block mt-2 bg-clip-text text-transparent bg-gradient-to-r from-primary via-indigo-400 to-primary">
                  inspires.
                </span>
              </motion.h1>

              <motion.p 
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed font-normal"
              >
                Discover the next generation of premium electronics. Crafted for those who demand excellence in every detail.
              </motion.p>

              <motion.div 
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                className="flex flex-col sm:flex-row items-center gap-4 pt-2"
              >
                <Button size="lg" className="h-14 px-8 text-base font-medium rounded-full bg-foreground text-background hover:bg-muted transition-all shadow-lg group w-full sm:w-auto overflow-hidden relative" asChild>
                  <Link href="/products">
                    <span className="relative z-10 flex items-center">
                      Shop the Collection
                      <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="h-14 px-8 text-base font-medium rounded-full border-border hover:bg-card text-foreground w-full sm:w-auto" asChild>
                  <Link href="/products?category=laptops">
                    Explore Mac
                  </Link>
                </Button>
              </motion.div>

              {/* Trust Indicators */}
              <motion.div 
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { delay: 1, duration: 1 } } }}
                className="flex items-center gap-5 pt-8 border-t border-border"
              >
                <div className="flex -space-x-4 shrink-0">
                  {['https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=60&q=80', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&q=80', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80'].map((avatar, i) => (
                    <motion.div 
                      key={i} 
                      whileHover={{ y: -5, scale: 1.1, zIndex: 10 }}
                      className="w-12 h-12 rounded-full border-[3px] border-background overflow-hidden shadow-sm relative z-0"
                    >
                      <img src={avatar} alt="" className="w-full h-full object-cover" />
                    </motion.div>
                  ))}
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-foreground">50k+ Customers</p>
                  <p className="text-[13px] text-muted-foreground">Rated 4.9/5 worldwide</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Right - hero image */}
            <motion.div 
              initial={{ opacity: 0, x: 50, rotateY: 10 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
              className="relative hidden lg:block"
            >
              <motion.div 
                animate={{ y: [0, -15, 0] }}
                transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                className="relative w-full aspect-square max-w-[550px] ml-auto"
              >
                {/* Decorative Elements */}
                <div className="absolute -top-10 -right-10 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />
                <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />

                {/* Main Hero Card */}
                <motion.div 
                  whileHover={{ scale: 1.02, rotateY: -5, rotateX: 5 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="relative w-full h-full rounded-[40px] overflow-hidden border border-border shadow-[var(--shadow-xl)] transform-gpu"
                >
                  <Image
                    src="https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=1000&q=80"
                    alt="Premium Electronics"
                    fill
                    className="object-cover transition-transform duration-1000 hover:scale-[1.03]"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent pointer-events-none" />

                  {/* Floating Notification */}
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5, type: "spring", stiffness: 200 }}
                    className="absolute bottom-10 left-10 right-10"
                  >
                    <div className="bg-card/70 backdrop-blur-2xl border border-border p-5 rounded-2xl flex items-center justify-between shadow-xl group hover:bg-card/80 transition-colors cursor-pointer">
                      <div>
                        <p className="text-[12px] font-semibold uppercase tracking-widest text-muted-foreground mb-1">New Arrival</p>
                        <p className="text-lg font-medium text-foreground">Pro Models Instock</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <ArrowRight className="w-5 h-5 -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-24 md:py-32 relative z-10 border-t border-border bg-secondary/30">
        <div className="container mx-auto px-4 md:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center text-center mb-16 md:mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight mb-5">
              Explore by Category.
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need, beautifully categorized.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 lg:gap-8">
            {CATEGORIES.map((category, index) => {
              const Icon = CATEGORY_ICONS[category.id] || Laptop
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Link href={`/products?category=${category.id}`}>
                    <div className="group relative overflow-hidden rounded-[24px] bg-card border border-border p-8 cursor-pointer transition-all duration-500 hover:border-primary/30 hover:shadow-[var(--shadow-lg)]">
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-500">
                        <Icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" strokeWidth={1.5} />
                      </div>
                      <h3 className="text-lg font-medium text-foreground tracking-wide mb-2 transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-[13px] font-medium text-muted-foreground flex items-center gap-1 group-hover:text-primary transition-colors">
                        Browse <ChevronRight className="w-3 h-3 pt-0.5 group-hover:translate-x-1 transition-transform" />
                      </p>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 md:py-32 relative text-foreground bg-background">
        <div className="container mx-auto px-4 md:px-8">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex flex-col md:flex-row md:items-end justify-between mb-16"
          >
            <div className="max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight mb-4">
                The Highlight Reel.
              </h2>
              <p className="text-lg text-muted-foreground">Curated selections that define the standard.</p>
            </div>
            <Button variant="link" asChild className="group text-primary hover:text-primary/80 text-base px-0 mt-6 md:mt-0">
              <Link href="/products" className="flex items-center">
                View all models
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
          >
            <ProductGrid products={featuredProducts} isLoading={isLoading} />
          </motion.div>
        </div>
      </section>

      {/* Features Outline */}
      <section className="py-24 border-y border-border bg-secondary/30">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
            {FEATURE_CARDS.map((feature, index) => (
              <motion.div 
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="flex flex-col items-start group"
              >
                <div className="w-14 h-14 rounded-2xl bg-card border border-border flex items-center justify-center mb-6 overflow-hidden relative">
                  <motion.div 
                    initial={false}
                    whileHover={{ scale: 1.5 }}
                    transition={{ type: "spring", stiffness: 300, damping: 10 }}
                    className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 rounded-2xl"
                  />
                  <feature.icon className="w-6 h-6 text-primary relative z-10 group-hover:scale-110 transition-transform duration-300" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2 tracking-wide group-hover:text-primary transition-colors">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed pr-6">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Minimal CTA Section */}
      <section className="py-32 relative overflow-hidden bg-background">
        <div className="container mx-auto px-4 md:px-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 40 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, type: "spring", stiffness: 50 }}
            className="relative rounded-[40px] overflow-hidden bg-card border border-border shadow-[var(--shadow-xl)] p-10 md:p-20 text-center flex flex-col items-center group"
          >
            {/* Soft background light */}
            <div className="absolute top-0 inset-x-0 h-px w-3/4 mx-auto bg-gradient-to-r from-transparent via-primary to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="absolute -top-10 inset-x-0 h-40 w-3/4 mx-auto bg-primary/10 blur-[100px] group-hover:bg-primary/20 transition-colors duration-700" />
            
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight leading-[1.1] mb-6 max-w-3xl relative z-10">
              Elevate your ecosystem today.
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-2xl text-center relative z-10">
              Sign up for an exclusive account to track orders, save wishlists, and receive tailored recommendations just for you.
            </p>
            <div className="flex items-center gap-4 relative z-10">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button size="lg" className="h-14 px-8 rounded-full bg-foreground text-background font-semibold hover:bg-muted transition-colors" asChild>
                  <Link href="/auth/signin">
                    Create an Account
                  </Link>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
