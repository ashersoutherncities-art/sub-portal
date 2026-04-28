import fs from 'node:fs/promises'
import path from 'node:path'
import pkg from 'pg'

const { Client } = pkg

const connectionString = process.env.SUPABASE_DB_URL

if (!connectionString) {
  console.error('Missing SUPABASE_DB_URL. Apply supabase/migrations/001_sub_portal.sql in Supabase SQL editor or export SUPABASE_DB_URL first.')
  process.exit(1)
}

const migrationPath = path.join(process.cwd(), 'supabase/migrations/001_sub_portal.sql')
const sql = await fs.readFile(migrationPath, 'utf8')
const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } })

try {
  await client.connect()
  await client.query(sql)
  console.log('✅ Migration applied successfully')
} catch (error) {
  console.error('❌ Migration failed:', error instanceof Error ? error.message : error)
  process.exitCode = 1
} finally {
  await client.end().catch(() => undefined)
}
