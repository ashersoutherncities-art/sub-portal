'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signIn } from 'next-auth/react'
import Link from 'next/link'
import { Header } from '@/components/ui/Header'
import { Toast } from '@/components/ui/Toast'
import { InvoiceModal } from '@/components/projects/InvoiceModal'
import {
  ChevronLeft, MapPin, Wrench, Calendar, AlertTriangle,
  CheckCircle2, Clock, ArrowUpRight, FileText, Plus, Shield, History
} from 'lucide-react'
import type { ActivityLogEntry, SubAssignment, SubTask, SubInvoice } from '@/lib/types'

function getDueDateColor(dateStr: string | null) {
  if (!dateStr) return 'text-gray-400'
  const due = new Date(dateStr)
  const now = new Date()
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'text-red-500'
  if (diffDays <= 3) return 'text-[#fa8c41]'
  return 'text-green-600'
}

function getDueDateBg(dateStr: string | null) {
  if (!dateStr) return 'bg-gray-50'
  const due = new Date(dateStr)
  const now = new Date()
  const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'bg-red-50'
  if (diffDays <= 3) return 'bg-orange-50'
  return 'bg-green-50'
}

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

const STATUS_LABELS: Record<string, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
}

const INVOICE_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-50 text-yellow-700',
  approved: 'bg-green-50 text-green-700',
  denied: 'bg-red-50 text-red-700',
  paid: 'bg-blue-50 text-blue-700',
}

function formatActivity(entry: ActivityLogEntry) {
  return entry.action.replaceAll('_', ' ')
}

export function ProjectDetailClient({ assignmentId }: { assignmentId: string }) {
  const { data: session, status } = useSession()
  const [assignment, setAssignment] = useState<SubAssignment | null>(null)
  const [tasks, setTasks] = useState<SubTask[]>([])
  const [invoices, setInvoices] = useState<SubInvoice[]>([])
  const [history, setHistory] = useState<ActivityLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [completingTask, setCompletingTask] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [assignRes, taskRes, invRes, historyRes] = await Promise.all([
        fetch('/api/assignments'),
        fetch(`/api/tasks?assignment_id=${assignmentId}`),
        fetch(`/api/invoices?assignment_id=${assignmentId}`),
        fetch(`/api/history?assignment_id=${assignmentId}&limit=20`),
      ])

      const assignments: SubAssignment[] = await assignRes.json()
      const found = Array.isArray(assignments) ? assignments.find(a => a.id === assignmentId) : null
      setAssignment(found || null)

      const taskData = await taskRes.json()
      setTasks(Array.isArray(taskData) ? taskData : [])

      const invData = await invRes.json()
      setInvoices(Array.isArray(invData) ? invData : [])

      const historyData = await historyRes.json()
      setHistory(Array.isArray(historyData) ? historyData : [])
    } catch {}
    setLoading(false)
  }, [assignmentId])

  useEffect(() => {
    if (!session?.user?.email) return
    const timeoutId = window.setTimeout(() => {
      void loadData()
    }, 0)
    return () => window.clearTimeout(timeoutId)
  }, [loadData, session])

  const markComplete = async (taskId: string) => {
    setCompletingTask(taskId)
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'completed' }),
      })
      if (res.ok) {
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: 'completed', completed_at: new Date().toISOString() } : t))
        setToast({ message: 'Task marked complete! Awaiting admin review.', type: 'success' })
        loadData()
      } else {
        const data = await res.json().catch(() => null)
        setToast({ message: data?.error || 'Failed to update task', type: 'error' })
      }
    } catch {
      setToast({ message: 'Failed to update task', type: 'error' })
    }
    setCompletingTask(null)
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fc]">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-4 bg-gray-100 rounded w-1/3" />
            <div className="h-48 bg-gray-100 rounded-2xl" />
            <div className="h-48 bg-gray-100 rounded-2xl" />
          </div>
        </main>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <button onClick={() => signIn()} className="bg-[#fa8c41] text-white px-6 py-3 rounded-xl">Sign In</button>
      </div>
    )
  }

  if (!assignment) {
    return (
      <div className="min-h-screen bg-[#f8f9fc]">
        <Header />
        <main className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h2 className="text-xl font-bold text-[#132452] mb-2">Project not found</h2>
          <Link href="/dashboard" className="text-[#fa8c41] hover:underline">← Back to Dashboard</Link>
        </main>
      </div>
    )
  }

  const completedTasks = tasks.filter(t => ['completed', 'approved'].includes(t.status)).length
  const totalTasks = tasks.length

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-[#132452]/60 hover:text-[#132452] mb-6 text-sm font-medium transition">
          <ChevronLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-[#132452] rounded-2xl p-6 mb-6 text-white">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin className="w-6 h-6 text-[#fa8c41]" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{assignment.project_name || assignment.project_address}</h1>
              {assignment.project_name && <p className="text-white/60 mt-0.5">{assignment.project_address}</p>}
              {assignment.trade && (
                <div className="flex items-center gap-2 mt-3">
                  <Wrench className="w-4 h-4 text-[#fa8c41]" />
                  <span className="bg-[#fa8c41]/20 text-[#fa8c41] text-sm font-medium px-3 py-0.5 rounded-full">{assignment.trade}</span>
                </div>
              )}
            </div>
            {totalTasks > 0 && (
              <div className="text-right flex-shrink-0">
                <div className="text-3xl font-bold text-[#fa8c41]">{completedTasks}/{totalTasks}</div>
                <div className="text-white/50 text-xs">tasks done</div>
                <div className="mt-2 h-1.5 w-24 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-[#fa8c41] rounded-full" style={{ width: `${totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#132452] mb-4">Tasks</h2>
          {tasks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <Clock className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No tasks assigned yet. Check back soon.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map(task => {
                const canComplete = ['not_started', 'in_progress'].includes(task.status)
                return (
                  <div key={task.id} className={`bg-white rounded-2xl border border-gray-100 p-5 ${getDueDateBg(task.due_date)} bg-opacity-50`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-semibold text-[#132452]">{task.title}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[task.priority] || PRIORITY_COLORS.medium}`}>{task.priority}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[task.status] || STATUS_COLORS.not_started}`}>{STATUS_LABELS[task.status] || task.status}</span>
                          {task.permit_required && (
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${
                              task.permit_status === 'approved' ? 'bg-green-50 text-green-700' :
                              task.permit_status === 'active' ? 'bg-blue-50 text-blue-700' :
                              'bg-yellow-50 text-yellow-700'
                            }`}>
                              <Shield className="w-3 h-3" />
                              Permit: {task.permit_status || 'pending'}
                            </span>
                          )}
                        </div>
                        {task.description && <p className="text-gray-500 text-sm mt-1">{task.description}</p>}
                        {task.due_date && (
                          <div className={`flex items-center gap-1.5 mt-2 text-xs font-medium ${getDueDateColor(task.due_date)}`}>
                            {new Date(task.due_date) < new Date() ? <AlertTriangle className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
                            Due {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                        )}
                        {task.admin_notes && task.status === 'rejected' && (
                          <div className="mt-2 p-2 bg-red-50 rounded-lg text-xs text-red-700">
                            <strong>Admin note:</strong> {task.admin_notes}
                          </div>
                        )}
                      </div>
                      {canComplete && (
                        <button onClick={() => markComplete(task.id)} disabled={completingTask === task.id} className="flex-shrink-0 flex items-center gap-1.5 bg-[#132452] hover:bg-[#0e1a3d] text-white text-sm font-semibold px-4 py-2 rounded-xl transition disabled:opacity-50">
                          {completingTask === task.id ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          Mark Complete
                        </button>
                      )}
                      {task.status === 'approved' && <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#132452]">Invoices</h2>
            <button onClick={() => setInvoiceModalOpen(true)} className="flex items-center gap-2 bg-[#fa8c41] hover:bg-orange-500 text-white font-semibold px-4 py-2 rounded-xl text-sm transition">
              <Plus className="w-4 h-4" />
              Submit Invoice
            </button>
          </div>

          {invoices.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-2">No invoices submitted yet</p>
              <p className="text-gray-400 text-sm">Click &quot;Submit Invoice&quot; to get paid for your work</p>
            </div>
          ) : (
            <div className="space-y-3">
              {invoices.map(inv => (
                <div key={inv.id} className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-semibold text-[#132452]">${Number(inv.amount).toLocaleString()}</span>
                        {inv.invoice_number && <span className="text-gray-400 text-sm">#{inv.invoice_number}</span>}
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${INVOICE_STATUS_COLORS[inv.status] || INVOICE_STATUS_COLORS.pending}`}>{inv.status}</span>
                      </div>
                      {inv.description && <p className="text-gray-500 text-sm">{inv.description}</p>}
                      {inv.denial_reason && <p className="text-red-600 text-xs mt-1"><strong>Denial reason:</strong> {inv.denial_reason}</p>}
                      {inv.payment_date && <p className="text-green-600 text-xs mt-1">Paid on {new Date(inv.payment_date).toLocaleDateString()}</p>}
                      <p className="text-gray-400 text-xs mt-1">Submitted {new Date(inv.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                    {inv.status === 'paid' && <ArrowUpRight className="w-5 h-5 text-green-500 flex-shrink-0" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-bold text-[#132452] mb-4">Recent Activity</h2>
          {history.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <History className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No project activity yet</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50 overflow-hidden">
              {history.map(entry => {
                const title = typeof entry.metadata?.title === 'string' ? entry.metadata.title : null
                const invoiceNumber = typeof entry.metadata?.invoice_number === 'string' ? entry.metadata.invoice_number : null

                return (
                  <div key={entry.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-[#132452] capitalize">{formatActivity(entry)}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {entry.actor_role === 'admin' ? 'Southern Cities team' : 'You'}
                          {title ? ` • ${title}` : ''}
                          {invoiceNumber ? ` • #${invoiceNumber}` : ''}
                        </p>
                      </div>
                      <p className="text-xs text-gray-400 whitespace-nowrap">{new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>

      <InvoiceModal
        isOpen={invoiceModalOpen}
        assignmentId={assignmentId}
        onClose={() => setInvoiceModalOpen(false)}
        onSuccess={() => {
          setInvoiceModalOpen(false)
          setToast({ message: 'Invoice submitted successfully!', type: 'success' })
          loadData()
        }}
      />

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
