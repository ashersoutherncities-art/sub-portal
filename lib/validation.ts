const ASSIGNMENT_STATUSES = ['active', 'completed', 'removed'] as const
const TASK_STATUSES = ['not_started', 'in_progress', 'completed', 'approved', 'rejected'] as const
const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const
const INVOICE_STATUSES = ['pending', 'approved', 'denied', 'paid'] as const

export class ValidationError extends Error {
  status: number

  constructor(message: string, status = 400) {
    super(message)
    this.name = 'ValidationError'
    this.status = status
  }
}

function asOptionalString(value: unknown, maxLength: number, field: string) {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string') throw new ValidationError(`${field} must be a string`)
  const trimmed = value.trim()
  if (!trimmed) return null
  if (trimmed.length > maxLength) throw new ValidationError(`${field} must be ${maxLength} characters or less`)
  return trimmed
}

function asRequiredString(value: unknown, maxLength: number, field: string) {
  const trimmed = asOptionalString(value, maxLength, field)
  if (!trimmed) throw new ValidationError(`${field} is required`)
  return trimmed
}

function asOptionalDate(value: unknown, field: string) {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ValidationError(`${field} must be a valid YYYY-MM-DD date`)
  }
  return value
}

function asEnum<T extends readonly string[]>(value: unknown, allowed: T, field: string): T[number] {
  if (typeof value !== 'string' || !allowed.includes(value)) {
    throw new ValidationError(`${field} must be one of: ${allowed.join(', ')}`)
  }
  return value as T[number]
}

function asOptionalBoolean(value: unknown, field: string) {
  if (value === undefined || value === null) return null
  if (typeof value !== 'boolean') throw new ValidationError(`${field} must be true or false`)
  return value
}

function asAmount(value: unknown) {
  const amount = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ValidationError('amount must be a positive number')
  }
  return Number(amount.toFixed(2))
}

export function validateAssignmentInput(body: Record<string, unknown>) {
  return {
    project_address: asRequiredString(body.project_address, 255, 'project_address'),
    project_name: asOptionalString(body.project_name, 255, 'project_name'),
    sub_email: asRequiredString(body.sub_email, 255, 'sub_email').toLowerCase(),
    sub_name: asOptionalString(body.sub_name, 255, 'sub_name'),
    trade: asOptionalString(body.trade, 120, 'trade'),
    status: body.status === undefined ? undefined : asEnum(body.status, ASSIGNMENT_STATUSES, 'status'),
  }
}

export function validateTaskCreateInput(body: Record<string, unknown>) {
  return {
    assignment_id: asRequiredString(body.assignment_id, 64, 'assignment_id'),
    title: asRequiredString(body.title, 255, 'title'),
    description: asOptionalString(body.description, 4000, 'description'),
    due_date: asOptionalDate(body.due_date, 'due_date'),
    priority: body.priority ? asEnum(body.priority, TASK_PRIORITIES, 'priority') : 'medium',
    permit_required: body.permit_required === undefined ? false : Boolean(asOptionalBoolean(body.permit_required, 'permit_required')),
  }
}

export function validateTaskAdminUpdateInput(body: Record<string, unknown>) {
  const updates: Record<string, unknown> = {}

  if (body.status !== undefined) updates.status = asEnum(body.status, TASK_STATUSES, 'status')
  if (body.admin_notes !== undefined) updates.admin_notes = asOptionalString(body.admin_notes, 4000, 'admin_notes')
  if (body.permit_status !== undefined) updates.permit_status = asOptionalString(body.permit_status, 120, 'permit_status')
  if (body.due_date !== undefined) updates.due_date = asOptionalDate(body.due_date, 'due_date')
  if (body.priority !== undefined) updates.priority = asEnum(body.priority, TASK_PRIORITIES, 'priority')

  if (Object.keys(updates).length === 0) {
    throw new ValidationError('No valid task fields provided')
  }

  return updates
}

export function validateSubTaskUpdateInput(body: Record<string, unknown>) {
  return {
    status: asEnum(body.status, ['in_progress', 'completed'] as const, 'status'),
  }
}

export function validateInvoiceCreateInput(body: Record<string, unknown>) {
  return {
    assignment_id: asRequiredString(body.assignment_id, 64, 'assignment_id'),
    invoice_number: asOptionalString(body.invoice_number, 120, 'invoice_number'),
    amount: asAmount(body.amount),
    description: asOptionalString(body.description, 1000, 'description'),
    work_completed: asOptionalString(body.work_completed, 4000, 'work_completed'),
    invoice_date: asOptionalDate(body.invoice_date, 'invoice_date'),
  }
}

export function validateInvoiceAdminUpdateInput(body: Record<string, unknown>) {
  const updates: Record<string, unknown> = {}

  if (body.status !== undefined) updates.status = asEnum(body.status, INVOICE_STATUSES, 'status')
  if (body.denial_reason !== undefined) updates.denial_reason = asOptionalString(body.denial_reason, 2000, 'denial_reason')
  if (body.admin_notes !== undefined) updates.admin_notes = asOptionalString(body.admin_notes, 4000, 'admin_notes')
  if (body.payment_date !== undefined) updates.payment_date = asOptionalDate(body.payment_date, 'payment_date')

  if (updates.status === 'denied' && !updates.denial_reason) {
    throw new ValidationError('denial_reason is required when denying an invoice')
  }

  if (updates.status === 'paid' && !updates.payment_date) {
    throw new ValidationError('payment_date is required when marking an invoice paid')
  }

  if (Object.keys(updates).length === 0) {
    throw new ValidationError('No valid invoice fields provided')
  }

  return updates
}
