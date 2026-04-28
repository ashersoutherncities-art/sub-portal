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
  const limit = Math.min(Number(searchParams.get('limit') || '50'), 100)
  const supabase = getSupabaseAdmin()
  const normalizedEmail = session.user.email.toLowerCase()

  if (assignmentId) {
    const { data: assignment } = await supabase
      .from('sub_assignments')
      .select('id')
      .eq('id', assignmentId)
      .eq('sub_email', normalizedEmail)
      .maybeSingle()

    if (!assignment) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data, error } = await supabase
      .from('sub_activity_log')
      .select('*')
      .eq('assignment_id', assignmentId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  }

  const { data: assignments, error: assignmentError } = await supabase
    .from('sub_assignments')
    .select('id')
    .eq('sub_email', normalizedEmail)
    .limit(100)

  if (assignmentError) {
    return NextResponse.json({ error: assignmentError.message }, { status: 500 })
  }

  const assignmentIds = (assignments || []).map((assignment) => assignment.id)

  if (assignmentIds.length === 0) {
    return NextResponse.json([])
  }

  const { data, error } = await supabase
    .from('sub_activity_log')
    .select('*')
    .in('assignment_id', assignmentIds)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
