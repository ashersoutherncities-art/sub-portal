'use client'

import { useState } from 'react'
import { X, DollarSign, FileText, Info } from 'lucide-react'

interface InvoiceModalProps {
  isOpen: boolean
  assignmentId: string
  onClose: () => void
  onSuccess: () => void
}

export function InvoiceModal({ isOpen, assignmentId, onClose, onSuccess }: InvoiceModalProps) {
  const [form, setForm] = useState({
    invoice_number: '',
    invoice_date: '',
    amount: '',
    description: '',
    work_completed: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignment_id: assignmentId,
          invoice_number: form.invoice_number || null,
          invoice_date: form.invoice_date || null,
          amount: parseFloat(form.amount),
          description: form.description || null,
          work_completed: form.work_completed || null,
        }),
      })

      if (res.ok) {
        setForm({ invoice_number: '', invoice_date: '', amount: '', description: '', work_completed: '' })
        onSuccess()
      } else {
        const data = await res.json()
        setError(data.error || 'Failed to submit invoice')
      }
    } catch {
      setError('Failed to submit invoice')
    }
    setLoading(false)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-[#132452]">Submit Invoice</h2>
            <p className="text-gray-500 text-sm mt-0.5">Submit your invoice for this project</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">{error}</div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number</label>
              <input
                type="text"
                value={form.invoice_number}
                onChange={e => setForm(f => ({ ...f, invoice_number: e.target.value }))}
                placeholder="INV-001"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#fa8c41] focus:border-transparent outline-none transition text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Date</label>
              <input
                type="date"
                value={form.invoice_date}
                onChange={e => setForm(f => ({ ...f, invoice_date: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#fa8c41] focus:border-transparent outline-none transition text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount ($) <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                placeholder="0.00"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#fa8c41] focus:border-transparent outline-none transition text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description of Work</label>
            <input
              type="text"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Roofing installation, Phase 1"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#fa8c41] focus:border-transparent outline-none transition text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Work Completed (details)</label>
            <textarea
              rows={4}
              value={form.work_completed}
              onChange={e => setForm(f => ({ ...f, work_completed: e.target.value }))}
              placeholder="Describe the work completed in detail..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#fa8c41] focus:border-transparent outline-none transition text-sm resize-none"
            />
          </div>

          {/* PDF upload notice */}
          <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-blue-800 text-sm font-medium">Invoice PDF</p>
              <p className="text-blue-700 text-sm mt-0.5">
                Please email your invoice PDF to{' '}
                <a href="mailto:asher@developthesouth.com" className="font-semibold hover:underline">
                  asher@developthesouth.com
                </a>{' '}
                with your invoice number in the subject line.
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#fa8c41] hover:bg-orange-500 text-white font-semibold rounded-xl transition disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              {loading ? 'Submitting...' : 'Submit Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
