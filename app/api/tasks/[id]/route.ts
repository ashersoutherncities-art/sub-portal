import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { insertAuditLog } from '@/lib/audit'
import { validateSubTaskUpdateInput, ValidationError } from '@/lib/validation'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id } = await params
    const body = await req.json()
    const payload = validateSubTaskUpdateInput(body)
    const supabase = getSupabaseAdmin()

    const { data: task } = await supabase
      .from('sub_tasks')
      .select('id, assignment_id, status, sub_assignments!inner(sub_email)')
      .eq('id', id)
      .eq('sub_assignments.sub_email', session.user.email.toLowerCase())
      .single()

    if (!task) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (task.status === 'approved' || task.status === 'rejected') {
      return NextResponse.json({ error: 'Reviewed tasks can no longer be updated' }, { status: 409 })
    }

    const updates: Record<string, unknown> = {
      status: payload.status,
      updated_at: new Date().toISOString(),
      completed_at: payload.status === 'completed' ? new Date().toISOString() : null,
    }

    const { data, error } = await supabase
      .from('sub_tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    await insertAuditLog({
      actorEmail: session.user.email,
      actorName: session.user.name,
      actorRole: 'subcontractor',
      entityType: 'task',
      entityId: data.id,
      assignmentId: data.assignment_id,
      action: `task_${payload.status}`,
      metadata: updates,
    })

    return NextResponse.json(data)
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }

    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}
