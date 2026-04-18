'use client'

import { SessionProvider } from 'next-auth/react'
import { AuthProvider } from '@/context/AuthContext'

// NOTE: ThemeProvider lives in layout.js (server component tree root).
// Do NOT add it here — double-wrapping causes duplicate context and hydration issues.
export function Providers({ children }) {
  return (
    <SessionProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </SessionProvider>
  )
}
