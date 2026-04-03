import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await req.json()
  const supabase = getSupabaseAdmin()

  // Verify this task belongs to the user
  const { data: task } = await supabase
    .from('sub_tasks')
    .select('id, assignment_id, sub_assignments!inner(sub_email)')
    .eq('id', id)
    .eq('sub_assignments.sub_email', session.user.email)
    .single()

  if (!task) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Only allow marking complete (status = in_progress or not_started → completed)
  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }

  if (body.status === 'completed') {
    updates.status = 'completed'
    updates.completed_at = new Date().toISOString()
  } else if (body.status === 'in_progress') {
    updates.status = 'in_progress'
  } else {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('sub_tasks')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
