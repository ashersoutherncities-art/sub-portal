import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase'
import { insertAuditLog } from '@/lib/audit'
import { isAdminEmail } from '@/lib/access'
import { validateAssignmentInput, ValidationError } from '@/lib/validation'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!isAdminEmail(session?.user?.email)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('sub_assignments')
    .select('*')
    .order('created_at', { ascending: false })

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
    const payload = validateAssignmentInput(body)
    const supabase = getSupabaseAdmin()
    const { data, error } = await supabase
      .from('sub_assignments')
      .insert({
        project_address: payload.project_address,
        project_name: payload.project_name,
        sub_email: payload.sub_email,
        sub_name: payload.sub_name,
        trade: payload.trade,
        status: payload.status || 'active',
      })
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
      action: 'assignment_created',
      metadata: {
        sub_email: data.sub_email,
        project_address: data.project_address,
        project_name: data.project_name,
        trade: data.trade,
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
