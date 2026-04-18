import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import axios from 'axios'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
const ADMIN_EMAIL = 'shivam21102056@gmail.com'

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      // This block only runs on the first sign-in
      if (account && profile) {
        token.googleAccessToken = account.access_token
        token.googleId = profile.sub
        token.email = profile.email
        token.name = profile.name
        token.picture = profile.picture

        // Exchange the Google access_token for a backend JWT
        try {
          const response = await axios.post(
            `${API_URL}/auth/google-login`,
            { GoogleToken: account.access_token },
            {
              headers: {
                Authorization: `Bearer ${account.access_token}`,
                'Content-Type': 'application/json',
              },
              timeout: 10000,
            }
          )

          if (response.data?.data) {
            const userData = response.data.data
            token.backendToken = userData.token
            token.userId = userData.user?.id
          }
        } catch (error) {
          console.error('Failed to exchange Google token with backend:', error.message)
          token.backendToken = null
        }
      }

      // ALWAYS enforce role based on email, DO NOT rely on backend!
      if (token.email === ADMIN_EMAIL) {
        token.role = 'Admin'
      } else {
        token.role = 'User'
      }

      return token
    },

    async session({ session, token }) {
      session.backendToken = token.backendToken || null
      session.googleAccessToken = token.googleAccessToken
      session.userId = token.userId
      session.role = token.role

      if (session.user) {
        session.user.id = token.userId
        session.user.role = token.role
        session.user.email = token.email
        session.user.name = token.name
        session.user.image = token.picture
      }

      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/signin',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
})

export { handler as GET, handler as POST }