import { getSupabaseAdmin } from '@/lib/supabase'

interface AuditLogInput {
  actorEmail?: string | null
  actorName?: string | null
  actorRole: 'admin' | 'subcontractor' | 'system'
  entityType: 'assignment' | 'task' | 'invoice'
  entityId: string
  action: string
  assignmentId?: string | null
  metadata?: Record<string, unknown> | null
}

export async function insertAuditLog(entry: AuditLogInput) {
  const supabase = getSupabaseAdmin()
  const payload = {
    actor_email: entry.actorEmail?.toLowerCase() || null,
    actor_name: entry.actorName || null,
    actor_role: entry.actorRole,
    entity_type: entry.entityType,
    entity_id: entry.entityId,
    assignment_id: entry.assignmentId || null,
    action: entry.action,
    metadata: entry.metadata || {},
  }

  const { error } = await supabase.from('sub_activity_log').insert(payload)
  if (error) {
    console.error('Failed to write audit log', error)
  }
}
