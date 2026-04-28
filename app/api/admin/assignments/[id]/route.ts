import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { insertAuditLog } from '@/lib/audit'
import { isAdminEmail } from '@/lib/access'
import { validateAssignmentInput, ValidationError } from '@/lib/validation'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { id } = await params
    const body = await req.json()
    const payload = validateAssignmentInput(body)
    const updates = Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined))
    const supabase = getSupabaseAdmin()

    const { data, error } = await supabase
      .from('sub_assignments')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    await insertAuditLog({
      actorEmail: session!.user!.email,
      actorName: session!.user!.name,
      actorRole: 'admin',
      entityType: 'assignment',
      entityId: data.id,
      assignmentId: data.id,
      action: 'assignment_updated',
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

  const { error } = await supabase
    .from('sub_assignments')
    .update({ status: 'removed' })
    .eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await insertAuditLog({
    actorEmail: session!.user!.email,
    actorName: session!.user!.name,
    actorRole: 'admin',
    entityType: 'assignment',
    entityId: id,
    assignmentId: id,
    action: 'assignment_removed',
  })

  return NextResponse.json({ success: true })
}
