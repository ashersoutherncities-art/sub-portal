'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Bell,
  Building2,
  CalendarRange,
  ChevronRight,
  ClipboardCheck,
  CircleDollarSign,
  FileStack,
  Files,
  GanttChartSquare,
  LayoutDashboard,
  Mail,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
  UserCircle2,
} from 'lucide-react'

import {
  availability,
  bidItems,
  compliance,
  dashboardStats,
  invoices,
  messages,
  navItems,
  onboarding,
  opportunities,
  projects,
  vendorProfile,
  type NavKey,
} from '@/lib/mock-portal-data'

const iconMap = {
  dashboard: LayoutDashboard,
  projects: Building2,
  opportunities: Sparkles,
  messages: MessageSquare,
  files: Files,
  bids: GanttChartSquare,
  invoices: CircleDollarSign,
  compliance: ShieldCheck,
  profile: UserCircle2,
}

const statusTone: Record<string, string> = {
  Current: 'bg-emerald-50 text-emerald-700',
  'Review soon': 'bg-amber-50 text-amber-700',
  Missing: 'bg-rose-50 text-rose-700',
  'On track': 'bg-emerald-50 text-emerald-700',
  'At risk': 'bg-amber-50 text-amber-700',
  Closeout: 'bg-sky-50 text-sky-700',
}

export function DashboardClient({ initialNav = 'dashboard', initialProjectId }: { initialNav?: NavKey; initialProjectId?: string } = {}) {
  const [activeNav, setActiveNav] = useState<NavKey>(initialNav)
  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId ?? projects[0]?.id ?? '')

  const selectedProject = useMemo(
    () => projects.find(project => project.id === selectedProjectId) ?? projects[0],
    [selectedProjectId],
  )

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f4f7fb_0%,#eef3f8_100%)] text-slate-900">
      <div className="border-b border-slate-200 bg-slate-950 text-slate-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Bell className="h-3.5 w-3.5 text-[#fa8c41]" />
            Temporary public review mode, sign-in bypassed for stakeholder review.
          </div>
          <div>Southern Cities Construction, vendor operating system preview</div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        <aside className="rounded-[28px] border border-slate-200 bg-slate-950 p-4 text-white shadow-[0_20px_60px_rgba(15,23,42,.16)] lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
          <div className="mb-6 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fa8c41] text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Southern Cities</p>
              <p className="text-xs text-slate-400">Vendor portal</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map(item => {
              const Icon = iconMap[item.key]
              const active = activeNav === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveNav(item.key)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition ${
                    active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="font-medium">{item.label}</span>
                </button>
              )
            })}
          </nav>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Availability</p>
            <div className="mt-3 space-y-3">
              {availability.map(slot => (
                <div key={slot.week} className="rounded-xl bg-slate-900/80 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">Week of {slot.week}</p>
                    <span className="text-xs text-[#fa8c41]">{slot.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{slot.crews}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="space-y-6">
          <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,.08)]">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm font-medium text-[#fa8c41]">{vendorProfile.company}</p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">Structured, action-oriented vendor workspace</h1>
                <p className="mt-2 max-w-3xl text-sm text-slate-500">
                  Manage projects, bids, messages, files, compliance, invoices, and onboarding from one clean operating system.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <MetricCard label="Primary trade" value={vendorProfile.trade} compact />
                <MetricCard label="Current payment terms" value={vendorProfile.paymentTerms} compact />
              </div>
            </div>
          </section>

          {activeNav === 'dashboard' && (
            <div className="space-y-6">
              <section className="grid gap-4 xl:grid-cols-4 md:grid-cols-2">
                {dashboardStats.map(stat => (
                  <MetricCard key={stat.label} label={stat.label} value={stat.value} note={stat.note} />
                ))}
              </section>

              <section className="grid gap-6 xl:grid-cols-[1.3fr_.9fr]">
                <Panel title="Action center" eyebrow="Next up">
                  <div className="space-y-3">
                    {selectedProject.tasks.map(task => (
                      <div key={task.title} className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 p-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                          <p className="mt-1 text-xs text-slate-500">{selectedProject.name} • {task.owner}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-medium text-slate-500">{task.due}</p>
                          <p className="mt-1 text-xs text-[#fa8c41]">{task.state}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Panel>

                <Panel title="Recommended projects" eyebrow="Pipeline feed">
                  <div className="space-y-3">
                    {opportunities.map(item => (
                      <div key={item.name} className="rounded-2xl bg-slate-50 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold">{item.name}</p>
                          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 shadow-sm">{item.fit}</span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500">{item.package} • Due {item.due}</p>
                        <p className="mt-1 text-sm text-slate-900">{item.value}</p>
                        <button type="button" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[#132452]">
                          {item.action} <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </Panel>
              </section>

              <section className="grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
                <Panel title="Project health snapshot" eyebrow="Live portfolio">
                  <div className="space-y-4">
                    {projects.map(project => (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => {
                          setSelectedProjectId(project.id)
                          setActiveNav('projects')
                        }}
                        className="w-full rounded-2xl border border-slate-200 p-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{project.name}</p>
                            <p className="mt-1 text-xs text-slate-500">{project.code} • {project.location}</p>
                          </div>
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusTone[project.status] ?? 'bg-slate-100 text-slate-700'}`}>{project.status}</span>
                        </div>
                        <div className="mt-4 h-2 rounded-full bg-slate-100">
                          <div className="h-2 rounded-full bg-[#132452]" style={{ width: `${project.completion}%` }} />
                        </div>
                        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                          <span>{project.nextMilestone}</span>
                          <span>{project.completion}% complete</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </Panel>

                <Panel title="Internal performance notes" eyebrow="Southern Cities only">
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
                      <Star className="h-3.5 w-3.5 text-[#fa8c41]" /> Internal only
                    </div>
                    <p>{selectedProject.notes}</p>
                  </div>
                </Panel>
              </section>
            </div>
          )}

          {activeNav === 'projects' && selectedProject && (
            <div className="space-y-6">
              <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#fa8c41]">Project workspace</p>
                    <h2 className="mt-1 text-2xl font-semibold text-slate-950">{selectedProject.name}</h2>
                    <p className="mt-1 text-sm text-slate-500">{selectedProject.code} • {selectedProject.location} • {selectedProject.stage}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {projects.map(project => (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => setSelectedProjectId(project.id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-medium ${project.id === selectedProject.id ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-600'}`}
                      >
                        {project.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-4">
                  <MetricCard label="Completion" value={`${selectedProject.completion}%`} note={selectedProject.health} />
                  <MetricCard label="Trade package" value={selectedProject.trade} />
                  <MetricCard label="Superintendent" value={selectedProject.superintendent} />
                  <MetricCard label="Next milestone" value={selectedProject.nextMilestone} />
                </div>
              </section>

              <section className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]">
                <Panel title="Tasks and action items" eyebrow="Field execution">
                  <div className="space-y-3">
                    {selectedProject.tasks.map(task => (
                      <div key={task.title} className="rounded-2xl border border-slate-200 p-4">
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">{task.state}</span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500">Owner: {task.owner} • Due: {task.due}</p>
                      </div>
                    ))}
                  </div>
                </Panel>

                <Panel title="RFI center" eyebrow="Questions and clarifications">
                  <div className="space-y-3">
                    {selectedProject.rfi.length === 0 ? (
                      <div className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">No open RFIs on this project. The vendor can still create a new RFI from the workspace.</div>
                    ) : (
                      selectedProject.rfi.map(item => (
                        <div key={item.id} className="rounded-2xl bg-slate-50 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold text-slate-900">{item.id}</p>
                            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600">{item.priority}</span>
                          </div>
                          <p className="mt-2 text-sm text-slate-700">{item.subject}</p>
                          <p className="mt-2 text-xs text-slate-500">{item.status} • {item.due}</p>
                        </div>
                      ))
                    )}
                  </div>
                </Panel>
              </section>

              <Panel title="Per-project file organization" eyebrow="Structured folders">
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {selectedProject.files.map(folder => (
                    <div key={folder.folder} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center gap-2 text-slate-900">
                        <FileStack className="h-4 w-4 text-[#fa8c41]" />
                        <p className="text-sm font-semibold">{folder.folder}</p>
                      </div>
                      <p className="mt-3 text-2xl font-semibold text-slate-950">{folder.items}</p>
                      <p className="mt-1 text-xs text-slate-500">{folder.updated}</p>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}

          {activeNav === 'opportunities' && (
            <Panel title="Opportunity board" eyebrow="Bid invites and recommendations">
              <div className="space-y-4">
                {opportunities.map(item => (
                  <div key={item.name} className="grid gap-4 rounded-2xl border border-slate-200 p-5 lg:grid-cols-[1.1fr_.8fr_.8fr_auto] lg:items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{item.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.package}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">Value</p>
                      <p className="text-sm font-medium">{item.value}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wide text-slate-400">Due</p>
                      <p className="text-sm font-medium">{item.due}</p>
                    </div>
                    <button type="button" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white">{item.action}</button>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {activeNav === 'messages' && (
            <Panel title="Message center" eyebrow="Project, accounting, and bid threads">
              <div className="grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
                <div className="space-y-3">
                  {messages.map(thread => (
                    <div key={thread.thread} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold">{thread.thread}</p>
                          <p className="mt-1 text-xs text-slate-500">{thread.category} • {thread.from}</p>
                        </div>
                        {thread.unread > 0 && <span className="rounded-full bg-[#fa8c41] px-2 py-1 text-xs font-semibold text-white">{thread.unread}</span>}
                      </div>
                      <p className="mt-3 text-sm text-slate-600">{thread.preview}</p>
                    </div>
                  ))}
                </div>
                <div className="rounded-3xl bg-slate-50 p-5">
                  <div className="flex items-center gap-2 text-slate-900">
                    <Mail className="h-4 w-4 text-[#fa8c41]" />
                    <p className="text-sm font-semibold">Thread structure</p>
                  </div>
                  <ul className="mt-4 space-y-3 text-sm text-slate-600">
                    <li>Project-specific channels for superintendent, PM, and field coordination.</li>
                    <li>Dedicated accounting threads for pay apps, waivers, and payment advice.</li>
                    <li>Preconstruction threads separated from active project execution.</li>
                    <li>Thread-level file attachments and task conversion for follow-up items.</li>
                  </ul>
                </div>
              </div>
            </Panel>
          )}

          {activeNav === 'files' && selectedProject && (
            <Panel title="File library" eyebrow="Global plus project-scoped organization">
              <div className="grid gap-6 xl:grid-cols-[1fr_.9fr]">
                <div className="space-y-4">
                  {projects.map(project => (
                    <div key={project.id} className="rounded-2xl border border-slate-200 p-4">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold">{project.name}</p>
                          <p className="text-xs text-slate-500">{project.code}</p>
                        </div>
                        <Link href={`/projects/${project.id}`} className="text-sm font-medium text-[#132452]">Open workspace</Link>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {project.files.map(folder => (
                          <div key={folder.folder} className="rounded-xl bg-slate-50 p-3">
                            <p className="text-xs font-semibold text-slate-700">{folder.folder}</p>
                            <p className="mt-1 text-xs text-slate-500">{folder.items} items • {folder.updated}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="rounded-3xl bg-slate-950 p-5 text-white">
                  <p className="text-sm font-semibold">Onboarding package area</p>
                  <p className="mt-2 text-sm text-slate-300">A single landing zone for all prerequisites before award or mobilization.</p>
                  <div className="mt-4 space-y-3">
                    {onboarding.map(item => (
                      <div key={item} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 text-sm">
                        <ClipboardCheck className="h-4 w-4 text-[#fa8c41]" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Panel>
          )}

          {activeNav === 'bids' && (
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title="Bid center" eyebrow="States and actions">
                <div className="space-y-3">
                  {bidItems.bids.map(item => (
                    <div key={item.project} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold">{item.project}</p>
                        <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">{item.status}</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-500">Estimator: {item.estimator} • Due {item.due}</p>
                      <p className="mt-3 text-sm text-slate-700">Next action: {item.next}</p>
                    </div>
                  ))}
                </div>
              </Panel>
              <Panel title="Change orders" eyebrow="Pricing to billing flow">
                <div className="space-y-3">
                  {bidItems.changeOrders.map(item => (
                    <div key={item.id} className="rounded-2xl border border-slate-200 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold">{item.id}</p>
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">{item.status}</span>
                      </div>
                      <p className="mt-2 text-sm text-slate-700">{item.project} • {item.amount}</p>
                      <p className="mt-2 text-xs text-slate-500">{item.reason}</p>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}

          {activeNav === 'invoices' && (
            <Panel title="Invoices and payments" eyebrow="Application for payment flow">
              <div className="space-y-4">
                {invoices.map(item => (
                  <div key={item.id} className="grid gap-4 rounded-2xl border border-slate-200 p-5 lg:grid-cols-[.7fr_1fr_auto] lg:items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-950">{item.id}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.project}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.amount}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.release} • {item.retainage}</p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">{item.status}</span>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {activeNav === 'compliance' && (
            <Panel title="Compliance tracker" eyebrow="Requirements and renewal status">
              <div className="grid gap-4 lg:grid-cols-2">
                {compliance.map(item => (
                  <div key={item.item} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-slate-950">{item.item}</p>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusTone[item.status] ?? 'bg-slate-100 text-slate-700'}`}>{item.status}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">{item.detail}</p>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {activeNav === 'profile' && (
            <div className="grid gap-6 xl:grid-cols-[.95fr_1.05fr]">
              <Panel title="Vendor profile" eyebrow="Capabilities and business settings">
                <div className="grid gap-4 md:grid-cols-2">
                  <MetricCard label="Primary contact" value={vendorProfile.contact} />
                  <MetricCard label="Service area" value={vendorProfile.serviceArea.join(', ')} />
                  <MetricCard label="Bonding" value={vendorProfile.bonding} />
                  <MetricCard label="Insurance" value={vendorProfile.insurance} />
                  <MetricCard label="Workforce" value={vendorProfile.workforce} />
                  <MetricCard label="Safety" value={vendorProfile.safety} />
                  <MetricCard label="Diversity status" value={vendorProfile.diversity} />
                  <MetricCard label="Vendor rating" value={`${vendorProfile.rating} / 5`} />
                </div>
              </Panel>
              <Panel title="Onboarding and mobilization" eyebrow="Ready-to-start package">
                <div className="space-y-3">
                  {onboarding.map(item => (
                    <div key={item} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
                      <ClipboardCheck className="h-4 w-4 text-[#fa8c41]" />
                      <span className="text-sm text-slate-700">{item}</span>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

function Panel({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_10px_40px_rgba(15,23,42,.06)]">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{eyebrow}</p>
      <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">{title}</h3>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function MetricCard({ label, value, note, compact = false }: { label: string; value: string; note?: string; compact?: boolean }) {
  return (
    <div className={`rounded-[24px] border border-slate-200 bg-white ${compact ? 'p-4' : 'p-5'} shadow-[0_10px_30px_rgba(15,23,42,.05)]`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
      <p className={`mt-2 font-semibold tracking-tight text-slate-950 ${compact ? 'text-base' : 'text-3xl'}`}>{value}</p>
      {note && <p className="mt-2 text-sm text-slate-500">{note}</p>}
    </div>
  )
}
