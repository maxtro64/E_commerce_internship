// FIX: Use HTTP for local development to avoid Mixed Content errors with Razorpay
// In production, set NEXT_PUBLIC_API_URL to your production API URL
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// Razorpay configuration
export const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_dbaCGd4lflsP8n'

export const CATEGORIES = [
  { id: 'Laptops', name: 'Laptops', icon: 'Laptop' },
  { id: 'Smartphones', name: 'Smartphones', icon: 'Smartphone' },
  { id: 'Headphones', name: 'Headphones', icon: 'Headphones' },
  { id: 'Smart Watches', name: 'Smart Watches', icon: 'Watch' },
  { id: 'Gaming Accessories', name: 'Gaming Accessories', icon: 'Gamepad2' },
  { id: 'Cameras', name: 'Cameras', icon: 'Camera' },
  { id: 'Monitors', name: 'Monitors', icon: 'Tv' },
  { id: 'Computer Accessories', name: 'Computer Accessories', icon: 'MousePointer2' },
]

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Best Rated' },
  { value: 'popular', label: 'Most Popular' },
]

export const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: '0-100', label: 'Under $100', min: 0, max: 100 },
  { id: '100-500', label: '$100 - $500', min: 100, max: 500 },
  { id: '500-1000', label: '$500 - $1000', min: 500, max: 1000 },
  { id: '1000-2000', label: '$1000 - $2000', min: 1000, max: 2000 },
  { id: '2000+', label: '$2000+', min: 2000, max: Infinity },
]

export const RATING_FILTERS = [
  { id: 'all', label: 'All Ratings' },
  { id: '4+', label: '4 Stars & Up' },
  { id: '3+', label: '3 Stars & Up' },
  { id: '2+', label: '2 Stars & Up' },
]

export const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-500' },
  { value: 'processing', label: 'Processing', color: 'bg-blue-500' },
  { value: 'shipped', label: 'Shipped', color: 'bg-purple-500' },
  { value: 'delivered', label: 'Delivered', color: 'bg-green-500' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-500' },
]
