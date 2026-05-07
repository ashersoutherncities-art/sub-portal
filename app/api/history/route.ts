import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const assignmentId = searchParams.get('assignment_id')
  const limit = Math.min(Number(searchParams.get('limit') || '50'), 100)
  const supabase = getSupabaseAdmin()

  let query = supabase
    .from('sub_activity_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (assignmentId) {
    query = query.eq('assignment_id', assignmentId)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
