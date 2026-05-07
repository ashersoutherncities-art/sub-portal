'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { DashboardClient } from '@/components/dashboard/DashboardClient'
import { projects } from '@/lib/mock-portal-data'

export function ProjectDetailClient({ assignmentId }: { assignmentId: string }) {
  const project = projects.find(item => item.id === assignmentId)

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold text-slate-950">Project workspace not found</h1>
          <p className="mt-2 text-sm text-slate-500">This preview route only includes the current demo project set.</p>
          <Link href="/dashboard" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#132452]">
            <ArrowLeft className="h-4 w-4" /> Back to dashboard
          </Link>
        </div>
      </div>
    )
  }

  return <DashboardClient initialNav="projects" initialProjectId={assignmentId} />
}
