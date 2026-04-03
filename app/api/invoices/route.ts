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

  let query = supabase
    .from('sub_invoices')
    .select('*')
    .eq('sub_email', session.user.email)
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

  const body = await req.json()
  const { assignment_id, invoice_number, amount, description, work_completed, invoice_date } = body

  if (!assignment_id || !amount) {
    return NextResponse.json({ error: 'assignment_id and amount are required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  // Verify assignment belongs to user
  const { data: assignment } = await supabase
    .from('sub_assignments')
    .select('id')
    .eq('id', assignment_id)
    .eq('sub_email', session.user.email)
    .single()

  if (!assignment) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data, error } = await supabase
    .from('sub_invoices')
    .insert({
      assignment_id,
      sub_email: session.user.email,
      invoice_number,
      amount,
      description,
      work_completed,
      invoice_date,
      status: 'pending',
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
