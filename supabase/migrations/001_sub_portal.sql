CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Sub assignments to projects
CREATE TABLE IF NOT EXISTS public.sub_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_address TEXT NOT NULL CHECK (char_length(trim(project_address)) > 0),
  project_name TEXT,
  sub_email TEXT NOT NULL,
  sub_name TEXT,
  trade TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'removed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS sub_assignments_active_unique_sub_project_idx
  ON public.sub_assignments (lower(sub_email), project_address)
  WHERE status = 'active';
CREATE INDEX IF NOT EXISTS sub_assignments_sub_email_idx ON public.sub_assignments (lower(sub_email));

-- Tasks assigned to subs
CREATE TABLE IF NOT EXISTS public.sub_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID NOT NULL REFERENCES public.sub_assignments(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  description TEXT,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed', 'approved', 'rejected')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  permit_required BOOLEAN NOT NULL DEFAULT FALSE,
  permit_status TEXT,
  completed_at TIMESTAMPTZ,
  approved_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS sub_tasks_assignment_id_idx ON public.sub_tasks (assignment_id);
CREATE INDEX IF NOT EXISTS sub_tasks_status_idx ON public.sub_tasks (status);

-- Invoice submissions from subs
CREATE TABLE IF NOT EXISTS public.sub_invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID NOT NULL REFERENCES public.sub_assignments(id) ON DELETE CASCADE,
  sub_email TEXT NOT NULL,
  invoice_number TEXT,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  description TEXT,
  work_completed TEXT,
  invoice_date DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied', 'paid')),
  denial_reason TEXT,
  payment_date DATE,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS sub_invoices_assignment_invoice_number_idx
  ON public.sub_invoices (assignment_id, invoice_number)
  WHERE invoice_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS sub_invoices_sub_email_idx ON public.sub_invoices (lower(sub_email));
CREATE INDEX IF NOT EXISTS sub_invoices_status_idx ON public.sub_invoices (status);

-- Audit trail for assignments, tasks, and invoices
CREATE TABLE IF NOT EXISTS public.sub_activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID REFERENCES public.sub_assignments(id) ON DELETE SET NULL,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('assignment', 'task', 'invoice')),
  entity_id UUID NOT NULL,
  action TEXT NOT NULL,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('admin', 'subcontractor', 'system')),
  actor_email TEXT,
  actor_name TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS sub_activity_log_assignment_id_idx ON public.sub_activity_log (assignment_id, created_at DESC);
CREATE INDEX IF NOT EXISTS sub_activity_log_entity_idx ON public.sub_activity_log (entity_type, entity_id, created_at DESC);

DROP TRIGGER IF EXISTS set_sub_tasks_updated_at ON public.sub_tasks;
CREATE TRIGGER set_sub_tasks_updated_at
BEFORE UPDATE ON public.sub_tasks
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS set_sub_invoices_updated_at ON public.sub_invoices;
CREATE TRIGGER set_sub_invoices_updated_at
BEFORE UPDATE ON public.sub_invoices
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
