'use client'

// Re-export the useAuth hook from AuthContext as the single source of truth.
// Previously this file had a catastrophic bug: useContext(useAuth) passed the
// hook function itself as the context object — always returning undefined.
export { useAuth, useAuth as useAuthentication } from '@/context/AuthContext'