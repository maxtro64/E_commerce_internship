'use client'

import { createContext, useContext, useEffect, useCallback, useRef } from 'react'
import { useSession, signIn, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { setBackendToken, clearBackendToken } from '@/lib/api/client'
import useCartStore from '@/store/cartStore'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const handledRedirect = useRef(false)

  const user = session?.user
  const role = user?.role || session?.role || 'User'
  const isAdmin = role === 'Admin'
  const isAuthenticated = status === 'authenticated'

  // Sync backend JWT and handle admin login redirect
  useEffect(() => {
    if (status === 'authenticated' && session?.backendToken) {
      setBackendToken(session.backendToken)
      // Sync local cart with backend on successful login
      useCartStore.getState().syncCart()
    } else if (status === 'unauthenticated') {
      clearBackendToken()
    }

    if (status === 'authenticated' && !handledRedirect.current) {
      handledRedirect.current = true
      // Check if user is coming directly from login flow
      if (typeof window !== 'undefined' && sessionStorage.getItem('isLoggingIn') === 'true') {
        sessionStorage.removeItem('isLoggingIn')
        if (isAdmin) {
          router.replace('/admin')
        }
      }
    }
  }, [status, session?.backendToken, isAdmin, router])

  const login = useCallback(async () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('isLoggingIn', 'true')
    }
    await signIn('google', { callbackUrl: '/' })
  }, [])

  const logout = useCallback(async () => {
    clearBackendToken()
    useCartStore.getState().setItems([])
    handledRedirect.current = false
    await signOut({ callbackUrl: '/' })
  }, [])

  const value = {
    user,
    role,
    isAdmin,
    isAuthenticated,
    isLoading: status === 'loading',
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}