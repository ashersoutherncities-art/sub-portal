import { getSupabaseAdmin } from '@/lib/supabase'
import { env } from '@/lib/env'

export function normalizeEmail(email?: string | null) {
  return email?.trim().toLowerCase() || null
}

export function isAdminEmail(email?: string | null) {
  return normalizeEmail(email) === env.adminEmail
}

export async function isAuthorizedPortalUser(email?: string | null) {
  const normalizedEmail = normalizeEmail(email)

  if (!normalizedEmail) return false
  if (isAdminEmail(normalizedEmail)) return true

  const supabase = getSupabaseAdmin()

  const [{ data: assignment }, { data: user }] = await Promise.all([
    supabase.from('sub_assignments').select('id').eq('sub_email', normalizedEmail).limit(1).maybeSingle(),
    supabase.from('sub_users').select('id').eq('email', normalizedEmail).limit(1).maybeSingle(),
  ])

  return Boolean(assignment?.id || user?.id)
}
