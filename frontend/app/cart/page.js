'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import { Loader2 } from 'lucide-react'

const CartPageContent = dynamic(() => import('./CartPageContent'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center bg-[#050505]">
      <Loader2 className="w-8 h-8 animate-spin text-white" />
    </div>
  )
})

const CartPage = () => {
  return <CartPageContent />
}

export default CartPage
