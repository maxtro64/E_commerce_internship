'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ArrowLeft, Lock, CreditCard, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { useCart } from '@/hooks/useCart'
import { formatCurrency } from '@/lib/utils'
import apiClient from '@/lib/api/client'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'

const CheckoutPage = () => {
  const router = useRouter()
  const { data: session, status } = useSession()
  // FIX: Use CartContext instead of Zustand cartStore
  const { items, totalPrice, clearCart, syncCart, isLoading: cartLoading } = useCart()

  const isAuthenticated = status === 'authenticated'
  const user = session?.user

  const [paymentMethod, setPaymentMethod] = useState('razorpay')
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentError, setPaymentError] = useState('')

  const [shippingInfo, setShippingInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
  })

  const [saveInfo, setSaveInfo] = useState(false)

  useEffect(() => {
    if (user) {
      setShippingInfo(prev => ({
        ...prev,
        firstName: user.name?.split(' ')[0] || '',
        lastName: user.name?.split(' ').slice(1).join(' ') || '',
        email: user.email || '',
      }))
    }
  }, [user])

  // FIX: Don't flash empty state during cart hydration
  if (cartLoading || status === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Add some items to checkout.</p>
          <Button asChild>
            <Link href="/products">Shop Now</Link>
          </Button>
        </div>
      </div>
    )
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setShippingInfo((prev) => ({ ...prev, [name]: value }))
  }

  // FIX: Properly load Razorpay script and use window.Razorpay
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true)
        return
      }
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handleRazorpayPayment = async () => {
    if (!isAuthenticated) {
      router.push('/auth/signin?callbackUrl=/checkout')
      return
    }
    setIsProcessing(true)
    setPaymentError('')

    try {
      // Step 1: Ensure cart is synced to backend first
      await syncCart()
      
      const subtotal = totalPrice()
      if (subtotal <= 0) {
        throw new Error('Your cart is empty.')
      }

      // Step 2: Create the REAL order in DB first (Status: Pending)
      // This will invoke OrderService which will also create the Razorpay order
      const orderRes = await apiClient.post('/orders', {
        shippingAddress: shippingInfo.address,
        shippingCity: shippingInfo.city,
        shippingPostalCode: shippingInfo.zipCode,
        shippingCountry: shippingInfo.country,
        paymentMethod: 'razorpay',
        notes: 'Razorpay payment initiated',
      })

      const createdOrder = orderRes.data?.data || orderRes.data
      if (!createdOrder?.razorpayOrderId) {
        throw new Error('Failed to initialize payment gateway through order creation.')
      }

      const { razorpayOrderId, totalAmount, id: realOrderId } = createdOrder

      // Step 3: Load and open Razorpay
      const rzpKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
      if (!rzpKeyId) {
        throw new Error('Razorpay Key ID is missing in frontend environment (.env.local)')
      }

      const loaded = await loadRazorpayScript()
      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay SDK. Please check your internet connection.')
      }

      const options = {
        key: rzpKeyId,
        amount: Math.round(totalAmount * 100),
        currency: 'INR',
        name: 'ElectroMart',
        description: 'Order #' + realOrderId.substring(0, 8),
        order_id: razorpayOrderId,
        // FIX: Add callback_url to handle redirect properly after payment
        callback_url: typeof window !== 'undefined' ? `${window.location.origin}/success?orderId=${realOrderId}` : '/success',
        // FIX: Add redirect_url for seamless redirect after payment
        redirect: false,
        handler: async (response) => {
          try {
            // PHASE 1: Verify Frontend Payload
            const verifyRes = await apiClient.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: realOrderId
            })

            if (verifyRes.data?.success || verifyRes.data?.data?.success) {
              // Step 5: Finalize
              clearCart()
              toast.success('Payment verified successfully!', { icon: '🎉' })
              router.push('/success?orderId=' + realOrderId)
            } else {
              const msg = 'Payment verification failed. Please contact support.'
              setPaymentError(msg)
              toast.error(msg)
              setIsProcessing(false)
            }
          } catch (error) {
            console.error('Payment verification error:', error)
            const msg = 'Payment was successful, but we failed to verify it. Please contact support with Order ID: ' + realOrderId
            setPaymentError(msg)
            toast.error(msg)
            setIsProcessing(false)
          }
        },
        prefill: {
          name: `${shippingInfo.firstName} ${shippingInfo.lastName}`,
          email: shippingInfo.email,
          contact: shippingInfo.phone,
        },
        theme: { color: '#2563eb' },
        // FIX: Add timeout and retry configuration
        timeout: 300, // 5 minutes
        modal: { 
          ondismiss: () => {
            setIsProcessing(false)
            // Redirect to orders page so they can try paying again later
            // or just stay on checkout
          },
          // FIX: Handle animation effect that may cause the localhost errors
          animation: true
        }
      }

      const rzp = new window.Razorpay(options)
      
      // FIX: Add error handler to catch and display Razorpay SDK errors
      rzp.on('payment.error', function (error) {
        console.error('Razorpay Payment Error:', error)
        let errorMsg = error.description || 'Payment failed. Please try again.'
        if (error.code === 'NETWORK_ERROR') {
          errorMsg = 'Network error. Please check your internet connection and try again.'
        }
        setPaymentError(errorMsg)
        toast.error(errorMsg)
        setIsProcessing(false)
      })
      
      // FIX: Handle payment processing event
      rzp.on('payment.processing', function (error) {
        console.log('Payment processing:', error)
      })
      
      rzp.open()
    } catch (error) {
      console.error('Checkout error:', error)
      const errorMsg = error.response?.data?.message || error.message || 'Checkout failed.'
      setPaymentError(errorMsg)
      toast.error(errorMsg)
      setIsProcessing(false)
    }
  }

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      router.push('/auth/signin?callbackUrl=/checkout')
      return
    }

    if (!shippingInfo.firstName || !shippingInfo.email || !shippingInfo.address || !shippingInfo.city) {
      const msg = 'Please fill in all required shipping information'
      setPaymentError(msg)
      toast.error(msg)
      return
    }

    if (paymentMethod === 'razorpay') {
      await handleRazorpayPayment()
    } else {
      // Cash on Delivery - Save real order
      try {
        setIsProcessing(true)
        setPaymentError('')
        
        // Ensure backend knows about cart items
        await syncCart()

        const orderRes = await apiClient.post('/orders', {
          shippingAddress: shippingInfo.address,
          shippingCity: shippingInfo.city,
          shippingPostalCode: shippingInfo.zipCode,
          shippingCountry: shippingInfo.country,
          paymentMethod: 'cod',
          notes: 'Cash on delivery order',
        })

        const realOrderId = orderRes.data?.data?.id || orderRes.data?.id
        clearCart()
        setIsProcessing(false)
        toast.success('Order placed successfully!', { icon: '📦' })
        router.push('/success?orderId=' + realOrderId)
      } catch (error) {
        console.error('COD order error:', error)
        const msg = error.response?.data?.message || 'Failed to place order. Please try again.'
        setPaymentError(msg)
        toast.error(msg)
        setIsProcessing(false)
      }
    }
  }

  const shippingCost = totalPrice() >= 50 ? 0 : 9.99
  const tax = totalPrice() * 0.08
  const total = totalPrice() + shippingCost + tax

  return (
    <div className="min-h-screen py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <Button variant="ghost" className="mb-4" asChild>
            <Link href="/cart">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Cart
            </Link>
          </Button>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            Checkout
          </h1>
        </div>

        {paymentError && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-3 text-red-400"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{paymentError}</p>
          </motion.div>
        )}

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-card border-border p-6">
              <h2 className="text-lg font-semibold text-foreground mb-6">
                Shipping Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">First Name *</label>
                  <Input
                    name="firstName"
                    value={shippingInfo.firstName}
                    onChange={handleInputChange}
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Last Name</label>
                  <Input
                    name="lastName"
                    value={shippingInfo.lastName}
                    onChange={handleInputChange}
                    placeholder="Doe"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Email *</label>
                  <Input
                    name="email"
                    type="email"
                    value={shippingInfo.email}
                    onChange={handleInputChange}
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Phone</label>
                  <Input
                    name="phone"
                    value={shippingInfo.phone}
                    onChange={handleInputChange}
                    placeholder="+91 9876543210"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-sm text-muted-foreground mb-2 block">Address *</label>
                  <Input
                    name="address"
                    value={shippingInfo.address}
                    onChange={handleInputChange}
                    placeholder="123 Main Street"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">City *</label>
                  <Input
                    name="city"
                    value={shippingInfo.city}
                    onChange={handleInputChange}
                    placeholder="Mumbai"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">State</label>
                  <Input
                    name="state"
                    value={shippingInfo.state}
                    onChange={handleInputChange}
                    placeholder="Maharashtra"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">ZIP / PIN Code</label>
                  <Input
                    name="zipCode"
                    value={shippingInfo.zipCode}
                    onChange={handleInputChange}
                    placeholder="400001"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Country</label>
                  <Input
                    name="country"
                    value={shippingInfo.country}
                    onChange={handleInputChange}
                    disabled
                  />
                </div>
              </div>

              <div className="mt-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <Checkbox
                    checked={saveInfo}
                    onCheckedChange={setSaveInfo}
                  />
                  <span className="text-sm text-muted-foreground">Save this information for next time</span>
                </label>
              </div>
            </Card>

            <Card className="bg-card border-border p-6">
              <h2 className="text-lg font-semibold text-foreground mb-6">
                Payment Method
              </h2>

              <div className="space-y-3">
                <div
                  className={`flex items-center space-x-4 p-4 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'razorpay'
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setPaymentMethod('razorpay')}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="w-4 h-4 text-primary"
                  />
                  <CreditCard className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium text-foreground">Pay with Card (Razorpay)</p>
                    <p className="text-sm text-muted-foreground">Secure payment via Razorpay — UPI, Cards, NetBanking</p>
                  </div>
                </div>

                <div
                  className={`flex items-center space-x-4 p-4 rounded-lg border cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setPaymentMethod('cod')}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="w-4 h-4 text-primary"
                  />
                  <Lock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">Cash on Delivery</p>
                    <p className="text-sm text-muted-foreground">Pay when you receive your order</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div>
            <Card className="bg-card border-border p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-foreground mb-6">
                Order Summary
              </h2>

              <div className="space-y-4 max-h-64 overflow-y-auto mb-4">
                {items.map((item) => (
                  <div key={item._id || item.id} className="flex gap-4">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-surface flex-shrink-0">
                      <Image
                        src={item.image || item.ImageUrl || '/placeholder.jpg'}
                        alt={item.name || item.Name}
                        fill
                        className="object-cover"
                      />
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground line-clamp-2">
                        {item.name || item.Name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency((item.discountedPrice || item.price || item.Price) * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <div className="space-y-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(totalPrice())}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Tax (8%)</span>
                  <span>{formatCurrency(tax)}</span>
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold text-foreground">
                  <span>Total</span>
                  <span>{formatCurrency(total)}</span>
                </div>
              </div>

              <Button
                className="w-full mt-6"
                size="lg"
                onClick={handlePlaceOrder}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <span className="flex items-center">
                    <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                    Processing...
                  </span>
                ) : paymentMethod === 'razorpay' ? (
                  <span className="flex items-center">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay Now
                  </span>
                ) : (
                  'Place Order'
                )}
              </Button>

              <p className="text-xs text-muted-foreground mt-4 text-center">
                By placing this order, you agree to our Terms of Service and Privacy Policy
              </p>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default CheckoutPage