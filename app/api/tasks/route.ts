import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const assignmentId = searchParams.get('assignment_id')

  const supabase = getSupabaseAdmin()

  // First verify this assignment belongs to the user
  if (assignmentId) {
    const { data: assignment } = await supabase
      .from('sub_assignments')
      .select('id')
      .eq('id', assignmentId)
      .eq('sub_email', session.user.email)
      .single()

    if (!assignment) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  }

  let query = supabase
    .from('sub_tasks')
    .select('*, sub_assignments!inner(sub_email)')
    .eq('sub_assignments.sub_email', session.user.email)
    .order('created_at', { ascending: false })

  if (assignmentId) {
    query = query.eq('assignment_id', assignmentId)
  }

  const { data, error } = await query

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
