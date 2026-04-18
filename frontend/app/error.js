'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCcw } from 'lucide-react'

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('App Error Boundary caught an error:', error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-2xl text-center"
      >
        <div className="w-16 h-16 bg-rose-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-8 h-8 text-rose-500" />
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-3">Something went wrong</h2>
        
        <p className="text-neutral-400 mb-8 text-[15px] leading-relaxed">
          We apologize for the inconvenience. A critical error has occurred. Please try refreshing the page or navigating back home.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            onClick={() => reset()}
            className="flex-1 bg-white text-black hover:bg-neutral-200 rounded-xl h-12 font-medium"
          >
            <RefreshCcw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          
          <Button 
            onClick={() => window.location.href = '/'}
            variant="outline"
            className="flex-1 border-white/20 text-white hover:bg-white/10 rounded-xl h-12 font-medium"
          >
            Go Home
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
