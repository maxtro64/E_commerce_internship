'use client'
import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn, useSession } from 'next-auth/react'
import { useAuth } from '@/context/AuthContext'
import { authAPI } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

const CallbackContent = () => {
  const [status, setStatus] = useState('processing')
  const [message, setMessage] = useState('Completing sign in...')
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'
  const { login } = useAuth()
  const { data: session } = useSession()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Check if we have a Google OAuth session
        if (!session?.accessToken) {
          // If no session, redirect to sign in
          router.push(`/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`)
          return
        }

        // Exchange Google token for our backend JWT
        const response = await authAPI.googleLogin(session.accessToken)

        if (response.token && response.user) {
          // Store the token and user info
          login(response.token, response.user)
          setStatus('success')
          setMessage('Sign in successful! Redirecting...')

          // Redirect to the intended page
          setTimeout(() => {
            router.push(callbackUrl)
          }, 1000)
        } else {
          throw new Error('Invalid response from server')
        }
      } catch (error) {
        console.error('Auth callback error:', error)
        setStatus('error')
        setMessage('Failed to complete sign in. Redirecting to sign in...')

        // Redirect to sign in page after a delay
        setTimeout(() => {
          router.push(`/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`)
        }, 2000)
      }
    }

    if (session) {
      handleCallback()
    }
  }, [session, callbackUrl, login, router])

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md bg-card border-border">
        <CardContent className="pt-8 pb-8">
          <div className="text-center">
            {status === 'processing' && (
              <>
                <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  {message}
                </h2>
              </>
            )}

            {status === 'success' && (
              <>
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  {message}
                </h2>
              </>
            )}

            {status === 'error' && (
              <>
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-2">
                  {message}
                </h2>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <Loader2 className="w-8 h-8 animate-spin text-primary" />
  </div>
)

const CallbackPage = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CallbackContent />
    </Suspense>
  )
}

export default CallbackPage
