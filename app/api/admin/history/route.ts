import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { isAdminEmail } from '@/lib/access'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const assignmentId = searchParams.get('assignment_id')
  const entityType = searchParams.get('entity_type')
  const limit = Math.min(Number(searchParams.get('limit') || '100'), 200)
  const supabase = getSupabaseAdmin()

  let query = supabase
    .from('sub_activity_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (assignmentId) query = query.eq('assignment_id', assignmentId)
  if (entityType) query = query.eq('entity_type', entityType)

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
