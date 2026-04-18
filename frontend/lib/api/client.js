import axios from 'axios'
import { getSession } from 'next-auth/react'
import { API_BASE_URL } from '../constants'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// FIX: The backend issues its OWN JWT token (not the Google access_token).
// We store the backend JWT in sessionStorage after login so it can be used here.
// The NextAuth session.accessToken is the Google OAuth token — NOT the backend JWT.

export function setBackendToken(token) {
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('backendToken', token)
  }
}

export function getBackendToken() {
  if (typeof window !== 'undefined') {
    return sessionStorage.getItem('backendToken') || localStorage.getItem('backendToken') || localStorage.getItem('token')
  }
  return null
}

export function clearBackendToken() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem('backendToken')
  }
}

apiClient.interceptors.request.use(
  async (config) => {
    // Prefer the backend-issued JWT stored in sessionStorage
    const backendToken = getBackendToken()
    if (backendToken) {
      config.headers.Authorization = `Bearer ${backendToken}`
      return config
    }

    // Fallback: try to get the Google access_token from NextAuth session
    // (only works for the initial google-login call)
    try {
      const session = await getSession()
      const token = session?.accessToken
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      // ignore
    }

    return config
  },
  (error) => Promise.reject(error)
)

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearBackendToken()
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/signin'
      }
    } else if (error.response?.status === 403) {
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/signin?error=AccessDenied'
      }
    }
    return Promise.reject(error)
  }
)

export default apiClient