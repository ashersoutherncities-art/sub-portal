'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signIn } from 'next-auth/react'
import Link from 'next/link'
import { Header } from '@/components/ui/Header'
import { Users, ClipboardList, DollarSign, Building2, ArrowRight } from 'lucide-react'
import type { SubAssignment, SubTask, SubInvoice } from '@/lib/types'

const ADMIN_EMAIL = 'dariuswalton906@gmail.com'

export function AdminDashboard() {
  const { data: session, status } = useSession()
  const [stats, setStats] = useState({
    activeSubs: 0,
    pendingReviews: 0,
    pendingInvoiceAmount: 0,
    projectsWithSubs: 0,
  })
  const [loading, setLoading] = useState(true)

  const loadStats = useCallback(async () => {
    setLoading(true)
    try {
      const [assignRes, taskRes, invRes] = await Promise.all([
        fetch('/api/admin/assignments'),
        fetch('/api/admin/tasks'),
        fetch('/api/admin/invoices'),
      ])

      const assignments: SubAssignment[] = await assignRes.json()
      const tasks: SubTask[] = await taskRes.json()
      const invoices: SubInvoice[] = await invRes.json()

      const activeAssignments = Array.isArray(assignments) ? assignments.filter(a => a.status === 'active') : []
      const uniqueSubs = new Set(activeAssignments.map(a => a.sub_email)).size
      const uniqueProjects = new Set(activeAssignments.map(a => a.project_address)).size
      const pendingReviews = Array.isArray(tasks) ? tasks.filter(t => t.status === 'completed').length : 0
      const pendingInvAmount = Array.isArray(invoices)
        ? invoices.filter(i => i.status === 'pending').reduce((s, i) => s + Number(i.amount), 0)
        : 0

      setStats({
        activeSubs: uniqueSubs,
        pendingReviews,
        pendingInvoiceAmount: pendingInvAmount,
        projectsWithSubs: uniqueProjects,
      })
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => {
    if (session?.user?.email !== ADMIN_EMAIL) return
    const timeoutId = window.setTimeout(() => {
      void loadStats()
    }, 0)
    return () => window.clearTimeout(timeoutId)
  }, [loadStats, session])

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8f9fc]">
        <div className="w-10 h-10 border-4 border-[#fa8c41]/30 border-t-[#fa8c41] rounded-full animate-spin" />
      </div>
    )
  }

  if (!session || session.user?.email !== ADMIN_EMAIL) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f8f9fc]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#132452] mb-4">Admin Access Required</h2>
          <p className="text-gray-500 mb-6">This area is restricted to administrators only.</p>
          {!session && (
            <button onClick={() => signIn()} className="bg-[#fa8c41] text-white px-6 py-3 rounded-xl font-semibold">Sign In</button>
          )}
        </div>
      </div>
    )
  }

  const statCards = [
    { label: 'Active Subs', value: stats.activeSubs, icon: Users, href: '/admin/projects', color: 'text-[#fa8c41]' },
    { label: 'Pending Reviews', value: stats.pendingReviews, icon: ClipboardList, href: '/admin/tasks', color: 'text-yellow-500' },
    { label: 'Pending Invoices ($)', value: `$${stats.pendingInvoiceAmount.toLocaleString()}`, icon: DollarSign, href: '/admin/invoices', color: 'text-green-500' },
    { label: 'Projects w/ Subs', value: stats.projectsWithSubs, icon: Building2, href: '/admin/projects', color: 'text-blue-500' },
  ]

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#132452]">Admin Dashboard</h1>
          <p className="text-[#132452]/50 mt-1">Manage subcontractors, tasks, and invoices</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-[#132452] rounded-2xl p-6 animate-pulse">
                <div className="h-3 bg-white/10 rounded w-2/3 mb-4" />
                <div className="h-8 bg-white/10 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map(card => (
              <Link key={card.label} href={card.href} className="bg-[#132452] rounded-2xl p-6 hover:bg-[#0e1a3d] transition group">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-white/50 text-xs font-semibold uppercase tracking-wider">{card.label}</p>
                  <card.icon className={`w-5 h-5 ${card.color} group-hover:scale-110 transition`} />
                </div>
                <p className={`text-2xl font-bold ${card.color}`}>{card.value}</p>
              </Link>
            ))}
          </div>
        )}

        <h2 className="text-xl font-bold text-[#132452] mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { href: '/admin/projects', title: 'Manage Projects', desc: 'Assign subs to projects and manage assignments', icon: Building2 },
            { href: '/admin/tasks', title: 'Review Tasks', desc: 'Approve or reject completed task submissions', icon: ClipboardList },
            { href: '/admin/invoices', title: 'Review Invoices', desc: 'Approve, deny, or mark invoices as paid', icon: DollarSign },
          ].map(action => (
            <Link key={action.href} href={action.href} className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition group">
              <div className="w-10 h-10 bg-[#132452]/5 rounded-xl flex items-center justify-center mb-4">
                <action.icon className="w-5 h-5 text-[#132452]" />
              </div>
              <h3 className="font-semibold text-[#132452] mb-1">{action.title}</h3>
              <p className="text-gray-500 text-sm">{action.desc}</p>
              <div className="flex items-center gap-1 text-[#fa8c41] text-sm font-medium mt-4 group-hover:gap-2 transition-all">
                Go <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
