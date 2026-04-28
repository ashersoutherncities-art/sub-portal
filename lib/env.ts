const requiredEnv = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
} as const

function getRequiredEnv(name: keyof typeof requiredEnv) {
  const value = requiredEnv[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }

  return value
}

export const env = {
  adminEmail: process.env.ADMIN_EMAIL?.toLowerCase() || 'dariuswalton906@gmail.com',
  nextAuthUrl: process.env.NEXTAUTH_URL,
  googleId: process.env.GOOGLE_ID,
  googleSecret: process.env.GOOGLE_SECRET,
  nextAuthSecret: getRequiredEnv('NEXTAUTH_SECRET'),
  supabaseUrl: getRequiredEnv('NEXT_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: getRequiredEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
  supabaseServiceRoleKey: getRequiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
}
