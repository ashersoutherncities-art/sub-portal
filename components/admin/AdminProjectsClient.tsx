'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { Header } from '@/components/ui/Header'
import { Toast } from '@/components/ui/Toast'
import { Building2, Plus, Trash2, ChevronDown, ChevronUp, UserPlus } from 'lucide-react'
import type { SubAssignment, DrawProject } from '@/lib/types'

const ADMIN_EMAIL = 'dariuswalton906@gmail.com'
const TRADES = ['Roofing', 'Electrical', 'Plumbing', 'Framing', 'HVAC', 'Drywall', 'Flooring', 'Painting', 'Masonry', 'Other']

interface GroupedProject {
  address: string
  projectName: string | null
  assignments: SubAssignment[]
}

export function AdminProjectsClient() {
  const { data: session, status } = useSession()
  const [assignments, setAssignments] = useState<SubAssignment[]>([])
  const [drawProjects, setDrawProjects] = useState<DrawProject[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedProject, setExpandedProject] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [addForm, setAddForm] = useState<{ projectAddress: string; projectName: string; subEmail: string; subName: string; trade: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [showAddProject, setShowAddProject] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [assignRes, projectRes] = await Promise.all([
        fetch('/api/admin/assignments'),
        fetch('/api/admin/projects'),
      ])
      const assignData = await assignRes.json()
      const projectData = await projectRes.json()
      setAssignments(Array.isArray(assignData) ? assignData : [])
      setDrawProjects(Array.isArray(projectData) ? projectData : [])
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => {
    if (session?.user?.email !== ADMIN_EMAIL) return
    const timeoutId = window.setTimeout(() => {
      void loadData()
    }, 0)
    return () => window.clearTimeout(timeoutId)
  }, [loadData, session])

  const addSub = async () => {
    if (!addForm) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/admin/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_address: addForm.projectAddress,
          project_name: addForm.projectName || null,
          sub_email: addForm.subEmail,
          sub_name: addForm.subName || null,
          trade: addForm.trade || null,
        }),
      })
      if (res.ok) {
        setToast({ message: 'Subcontractor assigned!', type: 'success' })
        setAddForm(null)
        loadData()
      } else {
        const data = await res.json()
        setToast({ message: data.error || 'Failed to assign sub', type: 'error' })
      }
    } catch {
      setToast({ message: 'Failed to assign sub', type: 'error' })
    }
    setSubmitting(false)
  }

  const removeSub = async (id: string) => {
    if (!confirm('Remove this sub from the project?')) return
    const res = await fetch(`/api/admin/assignments/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setToast({ message: 'Sub removed', type: 'success' })
      loadData()
    }
  }

  if (status === 'loading') {
    return <div className="flex items-center justify-center min-h-screen"><div className="w-10 h-10 border-4 border-[#fa8c41]/30 border-t-[#fa8c41] rounded-full animate-spin" /></div>
  }

  if (!session || session.user?.email !== ADMIN_EMAIL) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <button onClick={() => signIn()} className="bg-[#fa8c41] text-white px-6 py-3 rounded-xl font-semibold">Sign In</button>
      </div>
    )
  }

  // Group assignments by project address
  const grouped: Record<string, GroupedProject> = {}
  assignments.forEach(a => {
    if (!grouped[a.project_address]) {
      grouped[a.project_address] = { address: a.project_address, projectName: a.project_name, assignments: [] }
    }
    grouped[a.project_address].assignments.push(a)
  })

  // Also add draw projects that have no assignments yet
  drawProjects.forEach(p => {
    if (!grouped[p.address]) {
      grouped[p.address] = { address: p.address, projectName: p.project_name || null, assignments: [] }
    }
  })

  const groupedList = Object.values(grouped).sort((a, b) => a.address.localeCompare(b.address))

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#132452]">Projects & Sub Assignments</h1>
            <p className="text-[#132452]/50 mt-1">Assign subcontractors to projects</p>
          </div>
          <button
            onClick={() => setShowAddProject(!showAddProject)}
            className="flex items-center gap-2 bg-[#fa8c41] hover:bg-orange-500 text-white font-semibold px-4 py-2.5 rounded-xl transition text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Assignment
          </button>
        </div>

        {/* Add Assignment Form */}
        {showAddProject && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#132452] mb-4">New Sub Assignment</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project Address *</label>
                {drawProjects.length > 0 ? (
                  <div className="space-y-2">
                    <select
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
                      onChange={e => {
                        const project = drawProjects.find(p => p.address === e.target.value)
                        setAddForm(prev => ({
                          ...prev!,
                          projectAddress: e.target.value,
                          projectName: project?.project_name || '',
                          subEmail: prev?.subEmail || '',
                          subName: prev?.subName || '',
                          trade: prev?.trade || '',
                        }))
                      }}
                      defaultValue=""
                    >
                      <option value="">Select from existing projects...</option>
                      {drawProjects.map(p => (
                        <option key={p.id} value={p.address}>{p.address}{p.project_name ? ` — ${p.project_name}` : ''}</option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-400">or enter manually:</p>
                  </div>
                ) : null}
                <input
                  type="text"
                  placeholder="123 Main St, Charlotte, NC"
                  value={addForm?.projectAddress || ''}
                  onChange={e => setAddForm(prev => ({ projectAddress: e.target.value, projectName: prev?.projectName || '', subEmail: prev?.subEmail || '', subName: prev?.subName || '', trade: prev?.trade || '' }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none mt-1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name (optional)</label>
                <input
                  type="text"
                  placeholder="Oak Hill Renovation"
                  value={addForm?.projectName || ''}
                  onChange={e => setAddForm(prev => ({ ...prev!, projectName: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sub Email *</label>
                <input
                  type="email"
                  placeholder="contractor@email.com"
                  value={addForm?.subEmail || ''}
                  onChange={e => setAddForm(prev => ({ ...prev!, subEmail: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sub Name</label>
                <input
                  type="text"
                  placeholder="John Smith"
                  value={addForm?.subName || ''}
                  onChange={e => setAddForm(prev => ({ ...prev!, subName: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Trade</label>
                <select
                  value={addForm?.trade || ''}
                  onChange={e => setAddForm(prev => ({ ...prev!, trade: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
                >
                  <option value="">Select trade...</option>
                  {TRADES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => { setShowAddProject(false); setAddForm(null) }}
                className="px-4 py-2.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition text-sm"
              >
                Cancel
              </button>
              <button
                onClick={addSub}
                disabled={submitting || !addForm?.projectAddress || !addForm?.subEmail}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#132452] text-white font-semibold rounded-xl hover:bg-[#0e1a3d] transition text-sm disabled:opacity-50"
              >
                {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <UserPlus className="w-4 h-4" />}
                Assign Sub
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="bg-white rounded-2xl h-20 animate-pulse border border-gray-100" />)}
          </div>
        ) : groupedList.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No projects or assignments yet. Click &quot;Add Assignment&quot; to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {groupedList.map(project => {
              const isExpanded = expandedProject === project.address
              return (
                <div key={project.address} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                  <button
                    onClick={() => setExpandedProject(isExpanded ? null : project.address)}
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-[#132452]/5 rounded-xl flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-[#132452]" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#132452] text-sm">{project.projectName || project.address}</p>
                        {project.projectName && <p className="text-gray-400 text-xs">{project.address}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="bg-[#fa8c41]/10 text-[#fa8c41] text-xs font-medium px-2.5 py-1 rounded-full">
                        {project.assignments.length} sub{project.assignments.length !== 1 ? 's' : ''}
                      </span>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-gray-100 p-4">
                      {project.assignments.length === 0 ? (
                        <p className="text-gray-400 text-sm py-2 text-center">No subs assigned to this project yet</p>
                      ) : (
                        <div className="space-y-2">
                          {project.assignments.map(a => (
                            <div key={a.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                              <div>
                                <p className="font-medium text-[#132452] text-sm">{a.sub_name || a.sub_email}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <p className="text-gray-400 text-xs">{a.sub_email}</p>
                                  {a.trade && (
                                    <span className="bg-[#fa8c41]/10 text-[#fa8c41] text-xs px-2 py-0.5 rounded-full">{a.trade}</span>
                                  )}
                                </div>
                              </div>
                              <button
                                onClick={() => removeSub(a.id)}
                                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        onClick={() => {
                          setAddForm({ projectAddress: project.address, projectName: project.projectName || '', subEmail: '', subName: '', trade: '' })
                          setShowAddProject(true)
                        }}
                        className="mt-3 flex items-center gap-1.5 text-sm text-[#fa8c41] font-medium hover:underline"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add another sub
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
