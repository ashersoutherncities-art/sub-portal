'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signIn } from 'next-auth/react'
import Link from 'next/link'
import { Header } from '@/components/ui/Header'
import { MapPin, Wrench, ChevronRight, CheckCircle2, Clock, AlertCircle } from 'lucide-react'
import type { SubAssignment, SubTask } from '@/lib/types'

interface AssignmentWithProgress extends SubAssignment {
  total_tasks: number
  completed_tasks: number
}

export function DashboardClient() {
  const { data: session, status } = useSession()
  const [assignments, setAssignments] = useState<AssignmentWithProgress[]>([])
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [assignRes, taskRes] = await Promise.all([
        fetch('/api/assignments'),
        fetch('/api/tasks'),
      ])
      const assignData: SubAssignment[] = await assignRes.json()
      const taskData: SubTask[] = await taskRes.json()

      const enriched = (Array.isArray(assignData) ? assignData : []).map(a => {
        const tasks = (Array.isArray(taskData) ? taskData : []).filter(t => t.assignment_id === a.id)
        return {
          ...a,
          total_tasks: tasks.length,
          completed_tasks: tasks.filter(t => ['completed', 'approved'].includes(t.status)).length,
        }
      })

      setAssignments(enriched)
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!session?.user?.email) return
    const timeoutId = window.setTimeout(() => {
      void loadData()
    }, 0)
    return () => window.clearTimeout(timeoutId)
  }, [loadData, session])

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8f9fc]">
        <div className="w-10 h-10 border-4 border-[#fa8c41]/30 border-t-[#fa8c41] rounded-full animate-spin" />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8f9fc]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#132452] mb-4">Access Restricted</h2>
          <p className="text-gray-500 mb-6">Please sign in to view your projects</p>
          <button
            onClick={() => signIn(undefined, { callbackUrl: '/dashboard' })}
            className="bg-[#fa8c41] text-white px-6 py-3 rounded-xl font-semibold hover:bg-orange-500 transition"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#132452]">
            Welcome back, {session.user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-[#132452]/50 mt-1">Here are your active project assignments</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl p-6 animate-pulse border border-gray-100">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-gray-100 rounded w-1/2 mb-6" />
                <div className="h-2 bg-gray-100 rounded w-full mb-2" />
                <div className="h-8 bg-gray-100 rounded w-full mt-4" />
              </div>
            ))}
          </div>
        ) : assignments.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <div className="w-16 h-16 bg-[#132452]/5 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-[#132452]/30" />
            </div>
            <h3 className="text-lg font-semibold text-[#132452] mb-2">No projects assigned yet</h3>
            <p className="text-gray-500 max-w-sm mx-auto">
              You haven&apos;t been assigned to any projects yet. Contact Southern Cities Construction to get set up.
            </p>
            <a
              href="mailto:asher@developthesouth.com"
              className="mt-6 inline-flex items-center gap-2 bg-[#132452] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#0e1a3d] transition"
            >
              Contact Us
            </a>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
              <div className="bg-[#132452] rounded-2xl p-5">
                <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">Active Projects</p>
                <p className="text-[#fa8c41] text-2xl font-bold">{assignments.length}</p>
              </div>
              <div className="bg-[#132452] rounded-2xl p-5">
                <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">Total Tasks</p>
                <p className="text-[#fa8c41] text-2xl font-bold">{assignments.reduce((s, a) => s + a.total_tasks, 0)}</p>
              </div>
              <div className="bg-[#132452] rounded-2xl p-5 col-span-2 sm:col-span-1">
                <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">Completed Tasks</p>
                <p className="text-[#fa8c41] text-2xl font-bold">{assignments.reduce((s, a) => s + a.completed_tasks, 0)}</p>
              </div>
            </div>

            {/* Project Cards */}
            <h2 className="text-xl font-bold text-[#132452] mb-4">My Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assignments.map(a => {
                const progress = a.total_tasks > 0 ? Math.round((a.completed_tasks / a.total_tasks) * 100) : 0
                return (
                  <div key={a.id} className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition group">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-10 h-10 bg-[#132452]/5 rounded-xl flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-5 h-5 text-[#132452]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-[#132452] text-sm leading-snug truncate">
                          {a.project_name || a.project_address}
                        </h3>
                        {a.project_name && (
                          <p className="text-gray-400 text-xs mt-0.5 truncate">{a.project_address}</p>
                        )}
                      </div>
                    </div>

                    {a.trade && (
                      <div className="flex items-center gap-2 mb-4">
                        <Wrench className="w-3.5 h-3.5 text-[#fa8c41]" />
                        <span className="text-xs font-medium text-[#fa8c41] bg-[#fa8c41]/10 px-2 py-0.5 rounded-full">{a.trade}</span>
                      </div>
                    )}

                    {a.total_tasks > 0 && (
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs text-gray-500">Task progress</span>
                          <span className="text-xs font-medium text-[#132452]">{a.completed_tasks}/{a.total_tasks}</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#fa8c41] rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {progress === 100 && a.total_tasks > 0 ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-gray-400" />
                        )}
                        <span className="text-xs text-gray-400">
                          {progress === 100 && a.total_tasks > 0 ? 'Complete' : a.total_tasks === 0 ? 'No tasks yet' : 'In progress'}
                        </span>
                      </div>
                      <Link
                        href={`/projects/${a.id}`}
                        className="flex items-center gap-1 text-[#132452] font-semibold text-sm hover:text-[#fa8c41] transition"
                      >
                        View Project
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
