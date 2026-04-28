export interface SubAssignment {
  id: string
  project_address: string
  project_name: string | null
  sub_email: string
  sub_name: string | null
  trade: string | null
  status: 'active' | 'completed' | 'removed'
  created_at: string
}

export interface SubTask {
  id: string
  assignment_id: string
  title: string
  description: string | null
  due_date: string | null
  status: 'not_started' | 'in_progress' | 'completed' | 'approved' | 'rejected'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  permit_required: boolean
  permit_status: string | null
  completed_at: string | null
  approved_at: string | null
  admin_notes: string | null
  created_at: string
  updated_at: string
}

export interface SubInvoice {
  id: string
  assignment_id: string
  sub_email: string
  invoice_number: string | null
  amount: number
  description: string | null
  work_completed: string | null
  invoice_date: string | null
  status: 'pending' | 'approved' | 'denied' | 'paid'
  denial_reason: string | null
  payment_date: string | null
  admin_notes: string | null
  created_at: string
  updated_at: string
}

export interface DrawProject {
  id: string
  address: string
  project_name?: string | null
  borrower_name?: string | null
  status?: string | null
}

export interface ActivityLogEntry {
  id: string
  assignment_id: string | null
  entity_type: 'assignment' | 'task' | 'invoice'
  entity_id: string
  action: string
  actor_role: 'admin' | 'subcontractor' | 'system'
  actor_email: string | null
  actor_name: string | null
  metadata: Record<string, unknown>
  created_at: string
}
