import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { insertAuditLog } from '@/lib/audit'
import { isAdminEmail } from '@/lib/access'
import { validateInvoiceAdminUpdateInput, ValidationError } from '@/lib/validation'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { id } = await params
    const body = await req.json()
    const supabase = getSupabaseAdmin()
    const updates: Record<string, unknown> = {
      ...validateInvoiceAdminUpdateInput(body),
      updated_at: new Date().toISOString(),
    }

    if (updates.status === 'approved') {
      updates.denial_reason = null
      updates.payment_date = null
    }

    const { data, error } = await supabase
      .from('sub_invoices')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    await insertAuditLog({
      actorEmail: session!.user!.email,
      actorName: session!.user!.name,
      actorRole: 'admin',
      entityType: 'invoice',
      entityId: data.id,
      assignmentId: data.assignment_id,
      action: `invoice_${String(updates.status || 'updated')}`,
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
