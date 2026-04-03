import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'

const ADMIN_EMAIL = 'dariuswalton906@gmail.com'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (session?.user?.email !== ADMIN_EMAIL) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const assignmentId = searchParams.get('assignment_id')
  const status = searchParams.get('status')

  const supabase = getSupabaseAdmin()

  let query = supabase
    .from('sub_tasks')
    .select('*, sub_assignments(project_address, project_name, sub_email, sub_name, trade)')
    .order('created_at', { ascending: false })

  if (assignmentId) query = query.eq('assignment_id', assignmentId)
  if (status) query = query.eq('status', status)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (session?.user?.email !== ADMIN_EMAIL) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { assignment_id, title, description, due_date, priority, permit_required } = body

  if (!assignment_id || !title) {
    return NextResponse.json({ error: 'assignment_id and title are required' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('sub_tasks')
    .insert({
      assignment_id,
      title,
      description,
      due_date,
      priority: priority || 'medium',
      permit_required: permit_required || false,
      status: 'not_started',
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
