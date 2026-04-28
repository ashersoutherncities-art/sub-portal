import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import type { NextAuthOptions } from 'next-auth'
import { timingSafeEqual } from 'crypto'
import { getSupabaseAdmin } from '@/lib/supabase'
import { env } from '@/lib/env'
import { isAuthorizedPortalUser } from '@/lib/access'

export const authOptions: NextAuthOptions = {
  secret: env.nextAuthSecret,
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60,
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        try {
          const supabase = getSupabaseAdmin()
          const { data: user } = await supabase
            .from('sub_users')
            .select('id, email, name, password_hash')
            .eq('email', credentials.email.toLowerCase())
            .single()
          if (!user) return null
          // Simple password check (bcrypt would be better in prod)
          const { createHash } = await import('crypto')
          const hash = createHash('sha256').update(credentials.password).digest('hex')
          const hashBuffer = Buffer.from(hash)
          const storedHashBuffer = Buffer.from(user.password_hash)
          if (
            hashBuffer.length !== storedHashBuffer.length ||
            !timingSafeEqual(hashBuffer, storedHashBuffer)
          ) {
            return null
          }
          return { id: user.id, email: user.email, name: user.name }
        } catch {
          return null
        }
      },
    }),
    ...(env.googleId && env.googleSecret
      ? [
          GoogleProvider({
            clientId: env.googleId,
            clientSecret: env.googleSecret,
            authorization: {
              params: {
                prompt: 'consent',
                access_type: 'offline',
                response_type: 'code',
              },
            },
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        return isAuthorizedPortalUser(user.email)
      }

      return true
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        token.name = user.name
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; email?: string; name?: string | null }).id = token.id as string
        session.user.email = token.email as string
        session.user.name = token.name as string
      }
      return session
    },
  },
  pages: {
    signIn: '/',
    error: '/',
  },
  cookies: {
    sessionToken: {
      name: 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
}
