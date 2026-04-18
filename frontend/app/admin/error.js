'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCcw } from 'lucide-react'

export default function AdminError({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Admin Segment Error:', error)
  }, [error])

  return (
    <div className="flex flex-col items-center justify-center min-h-[60rem] p-6 text-center bg-[#020617]">
      <div className="w-20 h-20 rounded-full bg-rose-500/10 flex items-center justify-center mb-6 border border-rose-500/20">
        <AlertCircle className="w-10 h-10 text-rose-500" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Admin Dashboard Error</h2>
      <p className="text-neutral-400 max-w-md mb-8">
        We encountered a critical failure in the administrative interface. This usually happens due to a module resolution issue or an API timeout.
      </p>
      <div className="flex gap-4">
        <Button
          onClick={() => reset()}
          className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-6"
        >
          <RefreshCcw className="w-4 h-4 mr-2" />
          Try Again
        </Button>
        <Button
          variant="outline"
          onClick={() => window.location.href = '/'}
          className="border-white/10 text-neutral-400 hover:bg-white/5 rounded-xl px-6"
        >
          Back to Store
        </Button>
      </div>
    </div>
  )
}
