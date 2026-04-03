import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase'

// One-time setup route to create tables
// Call GET /api/setup?key=setup-subs-2024 to initialize
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  if (searchParams.get('key') !== 'setup-subs-2024') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const supabase = getSupabaseAdmin()
  const results: Record<string, string> = {}

  // Check if tables exist by trying to query them
  const { error: e1 } = await supabase.from('sub_assignments').select('id').limit(1)
  results.sub_assignments = e1 ? `❌ ${e1.message}` : '✅ exists'

  const { error: e2 } = await supabase.from('sub_tasks').select('id').limit(1)
  results.sub_tasks = e2 ? `❌ ${e2.message}` : '✅ exists'

  const { error: e3 } = await supabase.from('sub_invoices').select('id').limit(1)
  results.sub_invoices = e3 ? `❌ ${e3.message}` : '✅ exists'

  return NextResponse.json({
    message: 'Table status check complete',
    tables: results,
    sql: `-- Run this SQL in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/cmvvghgzsvfsfqdfgrpx/sql/new

CREATE TABLE IF NOT EXISTS sub_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_address TEXT NOT NULL,
  project_name TEXT,
  sub_email TEXT NOT NULL,
  sub_name TEXT,
  trade TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sub_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID REFERENCES sub_assignments(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  status TEXT DEFAULT 'not_started',
  priority TEXT DEFAULT 'medium',
  permit_required BOOLEAN DEFAULT FALSE,
  permit_status TEXT,
  completed_at TIMESTAMPTZ,
  approved_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sub_invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID REFERENCES sub_assignments(id) ON DELETE CASCADE,
  sub_email TEXT NOT NULL,
  invoice_number TEXT,
  amount NUMERIC NOT NULL,
  description TEXT,
  work_completed TEXT,
  invoice_date DATE,
  status TEXT DEFAULT 'pending',
  denial_reason TEXT,
  payment_date DATE,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);`,
  })
}
