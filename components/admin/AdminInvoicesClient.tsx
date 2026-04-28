'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { Header } from '@/components/ui/Header'
import { Toast } from '@/components/ui/Toast'
import { DollarSign, CheckCircle2, XCircle, Filter } from 'lucide-react'
import type { SubInvoice } from '@/lib/types'

const ADMIN_EMAIL = 'dariuswalton906@gmail.com'

type InvoiceWithMeta = SubInvoice & {
  sub_assignments?: {
    project_address: string
    project_name: string | null
    sub_name: string | null
  }
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  approved: 'bg-green-50 text-green-700 border-green-200',
  denied: 'bg-red-50 text-red-700 border-red-200',
  paid: 'bg-blue-50 text-blue-700 border-blue-200',
}

export function AdminInvoicesClient() {
  const { data: session, status } = useSession()
  const [invoices, setInvoices] = useState<InvoiceWithMeta[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [denyModal, setDenyModal] = useState<{ id: string; reason: string } | null>(null)
  const [payModal, setPayModal] = useState<{ id: string; date: string } | null>(null)
  const [processing, setProcessing] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/invoices?status=${filterStatus}`)
      const data = await res.json()
      setInvoices(Array.isArray(data) ? data : [])
    } catch {}
    setLoading(false)
  }, [filterStatus])

  useEffect(() => {
    if (session?.user?.email !== ADMIN_EMAIL) return
    const timeoutId = window.setTimeout(() => {
      void loadData()
    }, 0)
    return () => window.clearTimeout(timeoutId)
  }, [loadData, session])

  const updateInvoice = async (id: string, updates: Record<string, unknown>) => {
    setProcessing(id)
    try {
      const res = await fetch(`/api/admin/invoices/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      if (res.ok) {
        setToast({ message: 'Invoice updated!', type: 'success' })
        setDenyModal(null)
        setPayModal(null)
        loadData()
      } else {
        setToast({ message: 'Failed to update invoice', type: 'error' })
      }
    } catch {
      setToast({ message: 'Failed to update invoice', type: 'error' })
    }
    setProcessing(null)
  }

  if (status === 'loading') {
    return <div className="flex items-center justify-center min-h-screen"><div className="w-10 h-10 border-4 border-[#fa8c41]/30 border-t-[#fa8c41] rounded-full animate-spin" /></div>
  }

  if (!session || session.user?.email !== ADMIN_EMAIL) {
    return <div className="flex items-center justify-center min-h-screen"><button onClick={() => signIn()} className="bg-[#fa8c41] text-white px-6 py-3 rounded-xl font-semibold">Sign In</button></div>
  }

  const totalPending = invoices.filter(i => i.status === 'pending').reduce((s, i) => s + Number(i.amount), 0)

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#132452]">Invoice Review</h1>
          <p className="text-[#132452]/50 mt-1">Approve, deny, or mark invoices as paid</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Total Invoices', val: invoices.length, color: 'text-white' },
            { label: 'Pending ($)', val: `$${totalPending.toLocaleString()}`, color: 'text-yellow-400' },
            { label: 'Approved', val: invoices.filter(i => i.status === 'approved').length, color: 'text-green-400' },
            { label: 'Paid', val: invoices.filter(i => i.status === 'paid').length, color: 'text-blue-400' },
          ].map(s => (
            <div key={s.label} className="bg-[#132452] rounded-2xl p-4">
              <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-2">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.val}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2 mb-6 bg-white rounded-xl border border-gray-100 px-3 py-2 w-fit">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="text-sm text-[#132452] outline-none bg-transparent"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="denied">Denied</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />)}
          </div>
        ) : invoices.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <DollarSign className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No invoices found</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Sub / Project</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Amount</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Invoice #</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Date</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Status</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-gray-50/50 transition">
                      <td className="px-6 py-4">
                        <p className="font-medium text-[#132452] text-sm">{inv.sub_assignments?.sub_name || inv.sub_email}</p>
                        <p className="text-gray-400 text-xs">{inv.sub_assignments?.project_name || inv.sub_assignments?.project_address}</p>
                        {inv.description && <p className="text-gray-400 text-xs mt-0.5">{inv.description}</p>}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-[#132452]">${Number(inv.amount).toLocaleString()}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">{inv.invoice_number || '—'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">
                          {new Date(inv.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${STATUS_COLORS[inv.status] || STATUS_COLORS.pending}`}>
                          {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                        </span>
                        {inv.denial_reason && (
                          <p className="text-red-500 text-xs mt-1">Reason: {inv.denial_reason}</p>
                        )}
                        {inv.payment_date && (
                          <p className="text-green-600 text-xs mt-1">Paid: {new Date(inv.payment_date).toLocaleDateString()}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {inv.status === 'pending' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateInvoice(inv.id, { status: 'approved' })}
                              disabled={processing === inv.id}
                              className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => setDenyModal({ id: inv.id, reason: '' })}
                              className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Deny
                            </button>
                          </div>
                        )}
                        {inv.status === 'approved' && (
                          <button
                            onClick={() => setPayModal({ id: inv.id, date: new Date().toISOString().split('T')[0] })}
                            className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                          >
                            <DollarSign className="w-3.5 h-3.5" /> Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Deny Modal */}
      {denyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-[#132452] mb-4">Deny Invoice</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Denial Reason *</label>
              <textarea
                rows={3}
                placeholder="Explain why this invoice is being denied..."
                value={denyModal.reason}
                onChange={e => setDenyModal({ ...denyModal, reason: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-red-200 outline-none resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDenyModal(null)} className="flex-1 px-4 py-2.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition text-sm">Cancel</button>
              <button
                onClick={() => updateInvoice(denyModal.id, { status: 'denied', denial_reason: denyModal.reason })}
                disabled={!denyModal.reason}
                className="flex-1 px-4 py-2.5 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600 transition text-sm disabled:opacity-50"
              >
                Deny Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pay Modal */}
      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-[#132452] mb-4">Mark as Paid</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date</label>
              <input
                type="date"
                value={payModal.date}
                onChange={e => setPayModal({ ...payModal, date: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#fa8c41] outline-none"
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setPayModal(null)} className="flex-1 px-4 py-2.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition text-sm">Cancel</button>
              <button
                onClick={() => updateInvoice(payModal.id, { status: 'paid', payment_date: payModal.date })}
                className="flex-1 px-4 py-2.5 bg-[#132452] text-white font-semibold rounded-xl hover:bg-[#0e1a3d] transition text-sm"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}
