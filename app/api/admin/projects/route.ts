import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'

const ADMIN_EMAIL = 'dariuswalton906@gmail.com'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (session?.user?.email !== ADMIN_EMAIL) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const supabase = getSupabaseAdmin()

  // Try to get from draw_projects table
  const { data: drawProjects, error } = await supabase
    .from('draw_projects')
    .select('id, address, project_name, borrower_name, status')
    .order('created_at', { ascending: false })

  if (error) {
    // Fallback: return empty array, admin can add manually
    return NextResponse.json([])
  }

  return NextResponse.json(drawProjects || [])
}
