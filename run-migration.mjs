import pkg from 'pg'
const { Client } = pkg

// Supabase direct connection
// password is typically "postgres" for the db user, but we need the actual DB password
// Let's try via the session pooler connection string
const connectionString = 'postgresql://postgres.cmvvghgzsvfsfqdfgrpx:postgres@aws-0-us-east-1.pooler.supabase.com:6543/postgres'

const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } })

const sql = `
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
);
`

try {
  await client.connect()
  await client.query(sql)
  console.log('✅ Tables created successfully!')
  await client.end()
} catch (e) {
  console.error('❌ Error:', e.message)
  process.exit(1)
}
