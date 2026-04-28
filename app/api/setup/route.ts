import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json(
    {
      error: 'Setup route disabled. Apply SQL from supabase/migrations instead.',
      migration: 'supabase/migrations/001_sub_portal.sql',
    },
    { status: 410 }
  )
}
