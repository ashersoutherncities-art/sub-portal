import { NextRequest, NextResponse } from 'next/server'
import { after } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { insertAuditLog } from '@/lib/audit'
import { isAdminEmail } from '@/lib/access'
import { validateTaskCreateInput, ValidationError } from '@/lib/validation'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!isAdminEmail(session?.user?.email)) {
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
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const payload = validateTaskCreateInput(body)
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('sub_tasks')
      .insert({
        assignment_id: payload.assignment_id,
        title: payload.title,
        description: payload.description,
        due_date: payload.due_date,
        priority: payload.priority,
        permit_required: payload.permit_required,
        status: 'not_started',
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    after(
      insertAuditLog({
        actorEmail: session!.user!.email,
        actorName: session!.user!.name,
        actorRole: 'admin',
        entityType: 'task',
        entityId: data.id,
        assignmentId: data.assignment_id,
        action: 'task_created',
        metadata: {
          title: data.title,
          priority: data.priority,
          due_date: data.due_date,
          permit_required: data.permit_required,
        },
      }).catch((err) => console.error('audit log failed', err))
    )

    return NextResponse.json(data)
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }

    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}
