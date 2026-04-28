import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { insertAuditLog } from '@/lib/audit'
import { validateInvoiceCreateInput, ValidationError } from '@/lib/validation'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const assignmentId = searchParams.get('assignment_id')

  const supabase = getSupabaseAdmin()

  let query = supabase
    .from('sub_invoices')
    .select('*')
    .eq('sub_email', session.user.email.toLowerCase())
    .order('created_at', { ascending: false })

  if (assignmentId) {
    query = query.eq('assignment_id', assignmentId)
  }

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const payload = validateInvoiceCreateInput(body)
    const supabase = getSupabaseAdmin()

    const { data: assignment } = await supabase
      .from('sub_assignments')
      .select('id')
      .eq('id', payload.assignment_id)
      .eq('sub_email', session.user.email.toLowerCase())
      .single()

    if (!assignment) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data, error } = await supabase
      .from('sub_invoices')
      .insert({
        assignment_id: payload.assignment_id,
        sub_email: session.user.email.toLowerCase(),
        invoice_number: payload.invoice_number,
        amount: payload.amount,
        description: payload.description,
        work_completed: payload.work_completed,
        invoice_date: payload.invoice_date,
        status: 'pending',
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    await insertAuditLog({
      actorEmail: session.user.email,
      actorName: session.user.name,
      actorRole: 'subcontractor',
      entityType: 'invoice',
      entityId: data.id,
      assignmentId: data.assignment_id,
      action: 'invoice_submitted',
      metadata: {
        invoice_number: data.invoice_number,
        amount: data.amount,
        invoice_date: data.invoice_date,
      },
    })

    return NextResponse.json(data)
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }

    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}
