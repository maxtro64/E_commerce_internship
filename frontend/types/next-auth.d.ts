import NextAuth, { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    accessToken?: string
    googleId?: string
    userId?: string
    role?: string
    user: {
      id?: string
      role?: string
    } & DefaultSession['user']
  }

  interface User {
    id?: string
    role?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string
    googleId?: string
    userId?: string
    role?: string
    email?: string
    name?: string
    picture?: string
  }
}