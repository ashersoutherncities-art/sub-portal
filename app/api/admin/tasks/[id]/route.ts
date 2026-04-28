import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { insertAuditLog } from '@/lib/audit'
import { isAdminEmail } from '@/lib/access'
import { validateTaskAdminUpdateInput, ValidationError } from '@/lib/validation'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { id } = await params
    const body = await req.json()
    const updates: Record<string, unknown> = {
      ...validateTaskAdminUpdateInput(body),
      updated_at: new Date().toISOString(),
    }

    if (updates.status === 'approved') {
      updates.approved_at = new Date().toISOString()
    } else if (updates.status) {
      updates.approved_at = null
    }

    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('sub_tasks')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    await insertAuditLog({
      actorEmail: session!.user!.email,
      actorName: session!.user!.name,
      actorRole: 'admin',
      entityType: 'task',
      entityId: data.id,
      assignmentId: data.assignment_id,
      action: `task_${String(updates.status || 'updated')}`,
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

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  const supabase = getSupabaseAdmin()

  const { data: existing } = await supabase.from('sub_tasks').select('assignment_id').eq('id', id).maybeSingle()
  const { error } = await supabase.from('sub_tasks').delete().eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await insertAuditLog({
    actorEmail: session!.user!.email,
    actorName: session!.user!.name,
    actorRole: 'admin',
    entityType: 'task',
    entityId: id,
    assignmentId: existing?.assignment_id,
    action: 'task_deleted',
  })

  return NextResponse.json({ success: true })
}
