import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { isAdminEmail } from '@/lib/access'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const supabase = getSupabaseAdmin()
  const { data: drawProjects, error } = await supabase
    .from('draw_projects')
    .select('id, address, project_name, borrower_name, status')
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json([])
  }

  return NextResponse.json(drawProjects || [])
}
