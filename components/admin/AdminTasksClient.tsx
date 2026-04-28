'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { Header } from '@/components/ui/Header'
import { Toast } from '@/components/ui/Toast'
import { ClipboardList, Plus, CheckCircle2, XCircle, Filter } from 'lucide-react'
import type { SubAssignment, SubTask } from '@/lib/types'

const ADMIN_EMAIL = 'dariuswalton906@gmail.com'

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-blue-50 text-blue-700',
  high: 'bg-orange-50 text-orange-700',
  urgent: 'bg-red-50 text-red-700',
}

const STATUS_COLORS: Record<string, string> = {
  not_started: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-blue-50 text-blue-700',
  completed: 'bg-yellow-50 text-yellow-700',
  approved: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
}

type TaskWithMeta = SubTask & {
  sub_assignments?: {
    project_address: string
    project_name: string | null
    sub_email: string
    sub_name: string | null
    trade: string | null
  }
}

export function AdminTasksClient() {
  const { data: session, status } = useSession()
  const [tasks, setTasks] = useState<TaskWithMeta[]>([])
  const [assignments, setAssignments] = useState<SubAssignment[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterProject, setFilterProject] = useState('')
  const [adminNote, setAdminNote] = useState<{ taskId: string; note: string } | null>(null)

  const [createForm, setCreateForm] = useState({
    assignment_id: '',
    title: '',
    description: '',
    due_date: '',
    priority: 'medium',
    permit_required: false,
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [taskRes, assignRes] = await Promise.all([
        fetch('/api/admin/tasks'),
        fetch('/api/admin/assignments'),
      ])
      const taskData = await taskRes.json()
      const assignData = await assignRes.json()
      setTasks(Array.isArray(taskData) ? taskData : [])
      setAssignments(Array.isArray(assignData) ? assignData.filter((a: SubAssignment) => a.status === 'active') : [])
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

  const createTask = async () => {
    if (!createForm.assignment_id || !createForm.title) return
    try {
      const res = await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      })
      if (res.ok) {
        setToast({ message: 'Task created!', type: 'success' })
        setShowCreateForm(false)
        setCreateForm({ assignment_id: '', title: '', description: '', due_date: '', priority: 'medium', permit_required: false })
        loadData()
      } else {
        const d = await res.json()
        setToast({ message: d.error || 'Failed to create task', type: 'error' })
      }
    } catch {
      setToast({ message: 'Failed to create task', type: 'error' })
    }
  }

  const updateTaskStatus = async (taskId: string, newStatus: string, notes?: string) => {
    try {
      const body: Record<string, unknown> = { status: newStatus }
      if (notes) body.admin_notes = notes
      const res = await fetch(`/api/admin/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (res.ok) {
        setToast({ message: `Task ${newStatus === 'approved' ? 'approved' : 'rejected'}!`, type: 'success' })
        setAdminNote(null)
        loadData()
      }
    } catch {
      setToast({ message: 'Failed to update task', type: 'error' })
    }
  }

  if (status === 'loading') {
    return <div className="flex items-center justify-center min-h-screen"><div className="w-10 h-10 border-4 border-[#fa8c41]/30 border-t-[#fa8c41] rounded-full animate-spin" /></div>
  }

  if (!session || session.user?.email !== ADMIN_EMAIL) {
    return <div className="flex items-center justify-center min-h-screen"><button onClick={() => signIn()} className="bg-[#fa8c41] text-white px-6 py-3 rounded-xl font-semibold">Sign In</button></div>
  }

  const uniqueProjects = [...new Set(assignments.map(a => a.project_address))]

  const filteredTasks = tasks.filter(t => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false
    if (filterProject && t.sub_assignments?.project_address !== filterProject) return false
    return true
  })

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#132452]">Task Management</h1>
            <p className="text-[#132452]/50 mt-1">Create and review sub tasks</p>
          </div>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 bg-[#fa8c41] hover:bg-orange-500 text-white font-semibold px-4 py-2.5 rounded-xl transition text-sm"
          >
            <Plus className="w-4 h-4" />
            Create Task
          </button>
        </div>

        {/* Create Task Form */}
        {showCreateForm && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#132452] mb-4">New Task</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Sub Assignment *</label>
                <select
                  value={createForm.assignment_id}
                  onChange={e => setCreateForm(f => ({ ...f, assignment_id: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
                >
                  <option value="">Select sub + project...</option>
                  {assignments.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.sub_name || a.sub_email} — {a.project_name || a.project_address}{a.trade ? ` (${a.trade})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  placeholder="Install roof decking"
                  value={createForm.title}
                  onChange={e => setCreateForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  placeholder="Detailed task description..."
                  value={createForm.description}
                  onChange={e => setCreateForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={createForm.due_date}
                  onChange={e => setCreateForm(f => ({ ...f, due_date: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={createForm.priority}
                  onChange={e => setCreateForm(f => ({ ...f, priority: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="permit_required"
                  checked={createForm.permit_required}
                  onChange={e => setCreateForm(f => ({ ...f, permit_required: e.target.checked }))}
                  className="w-4 h-4 accent-[#fa8c41]"
                />
                <label htmlFor="permit_required" className="text-sm font-medium text-gray-700">Permit Required</label>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowCreateForm(false)} className="px-4 py-2.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition text-sm">Cancel</button>
              <button
                onClick={createTask}
                disabled={!createForm.assignment_id || !createForm.title}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#132452] text-white font-semibold rounded-xl hover:bg-[#0e1a3d] transition text-sm disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                Create Task
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-100 px-3 py-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="text-sm text-[#132452] outline-none bg-transparent"
            >
              <option value="all">All Statuses</option>
              <option value="not_started">Not Started</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Pending Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          {uniqueProjects.length > 0 && (
            <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-100 px-3 py-2">
              <select
                value={filterProject}
                onChange={e => setFilterProject(e.target.value)}
                className="text-sm text-[#132452] outline-none bg-transparent"
              >
                <option value="">All Projects</option>
                {uniqueProjects.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />)}
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <ClipboardList className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No tasks found. Create one to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map(task => {
              const needsReview = task.status === 'completed'
              return (
                <div key={task.id} className={`bg-white rounded-2xl border p-5 ${needsReview ? 'border-yellow-200 bg-yellow-50/30' : 'border-gray-100'}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold text-[#132452]">{task.title}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium}`}>{task.priority}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[task.status] || STATUS_COLORS.not_started}`}>
                          {task.status === 'completed' ? 'Pending Review' : task.status.replace('_', ' ')}
                        </span>
                      </div>
                      {task.description && <p className="text-gray-500 text-sm mb-1">{task.description}</p>}
                      <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                        {task.sub_assignments && (
                          <>
                            <span className="font-medium text-[#132452]/70">{task.sub_assignments.sub_name || task.sub_assignments.sub_email}</span>
                            <span>·</span>
                            <span>{task.sub_assignments.project_name || task.sub_assignments.project_address}</span>
                          </>
                        )}
                        {task.due_date && <span>· Due {new Date(task.due_date).toLocaleDateString()}</span>}
                      </div>
                    </div>

                    {needsReview && (
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {adminNote?.taskId === task.id ? (
                          <div className="flex flex-col gap-2 min-w-48">
                            <input
                              type="text"
                              placeholder="Rejection reason..."
                              value={adminNote.note}
                              onChange={e => setAdminNote({ taskId: task.id, note: e.target.value })}
                              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-200"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => updateTaskStatus(task.id, 'rejected', adminNote.note)}
                                className="flex-1 flex items-center justify-center gap-1 bg-red-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Reject
                              </button>
                              <button
                                onClick={() => setAdminNote(null)}
                                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <button
                              onClick={() => updateTaskStatus(task.id, 'approved')}
                              className="flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-3 py-2 rounded-xl transition"
                            >
                              <CheckCircle2 className="w-4 h-4" /> Approve
                            </button>
                            <button
                              onClick={() => setAdminNote({ taskId: task.id, note: '' })}
                              className="flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold px-3 py-2 rounded-xl transition"
                            >
                              <XCircle className="w-4 h-4" /> Reject
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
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
