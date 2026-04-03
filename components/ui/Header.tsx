'use client'

import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LogOut, LayoutDashboard, Settings, Building2 } from 'lucide-react'

const ADMIN_EMAIL = 'dariuswalton906@gmail.com'

export function Header() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const isAdmin = session?.user?.email === ADMIN_EMAIL

  const navLinks = isAdmin
    ? [
        { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/admin/projects', label: 'Projects', icon: Building2 },
        { href: '/admin/tasks', label: 'Tasks', icon: Settings },
        { href: '/admin/invoices', label: 'Invoices', icon: Settings },
      ]
    : [
        { href: '/dashboard', label: 'My Projects', icon: LayoutDashboard },
      ]

  return (
    <header className="bg-[#132452] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-6">
            <Link href={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-[#fa8c41] rounded-lg flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <span className="text-white font-bold text-base hidden sm:block">SC Sub Portal</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    pathname === link.href || pathname.startsWith(link.href + '/')
                      ? 'bg-white/20 text-white'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {session?.user && (
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#fa8c41]/20 flex items-center justify-center text-[#fa8c41] font-bold text-sm">
                  {session.user.name?.[0] || session.user.email?.[0] || '?'}
                </div>
                <span className="text-white/80 text-sm">{session.user.name?.split(' ')[0]}</span>
                {isAdmin && (
                  <span className="bg-[#fa8c41] text-white text-xs px-2 py-0.5 rounded-full font-semibold">Admin</span>
                )}
              </div>
            )}
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm transition p-1.5 rounded-lg hover:bg-white/10"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      {navLinks.length > 1 && (
        <div className="md:hidden border-t border-white/10 px-4 py-2 flex gap-1 overflow-x-auto">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                pathname === link.href || pathname.startsWith(link.href + '/')
                  ? 'bg-white/20 text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}
