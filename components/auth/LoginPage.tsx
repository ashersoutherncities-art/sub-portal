'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'

export function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [credLoading, setCredLoading] = useState(false)

  const handleGoogle = async () => {
    setLoading(true)
    await signIn('google', { callbackUrl: '/dashboard' })
  }

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault()
    setCredLoading(true)
    setError('')
    const res = await signIn('credentials', {
      email,
      password,
      callbackUrl: '/dashboard',
      redirect: false,
    })
    if (res?.error) {
      setError('Invalid email or password.')
      setCredLoading(false)
    } else if (res?.url) {
      window.location.href = res.url
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Left Panel */}
      <div className="lg:w-1/2 bg-[#132452] flex flex-col justify-center px-8 lg:px-16 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#fa8c41] rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <span className="text-white font-bold text-xl">Southern Cities</span>
          </div>
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">Sub Portal</h1>
        <p className="text-white/70 text-lg mb-10 max-w-md">
          Your dedicated workspace for Southern Cities Construction projects. View tasks, track progress, and submit invoices.
        </p>
        <div className="space-y-4">
          {[
            { title: 'Project Assignments', desc: 'See all projects you\'re assigned to with full details' },
            { title: 'Task Tracking', desc: 'View due dates, priorities, and mark work complete' },
            { title: 'Invoice Submission', desc: 'Submit invoices and track payment status' },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-[#fa8c41] mt-2 flex-shrink-0" />
              <div>
                <div className="text-white font-semibold">{f.title}</div>
                <div className="text-white/60 text-sm">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel */}
      <div className="lg:w-1/2 flex items-center justify-center bg-gray-50 px-8 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="lg:hidden mb-6 flex justify-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#132452] rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-[#fa8c41]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <span className="text-[#132452] font-bold text-lg">Southern Cities Construction</span>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-[#132452] mb-1">Welcome back</h2>
            <p className="text-gray-500 mb-8 text-sm">Sign in with your Google account to access your projects</p>

            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full py-3.5 border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-[#132452]/30 transition flex items-center justify-center gap-3 font-medium text-gray-700 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-gray-300 border-t-[#132452] rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              )}
              {loading ? 'Signing in...' : 'Sign in with Google'}
            </button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
              <div className="relative flex justify-center text-xs"><span className="bg-white px-3 text-gray-400">or sign in with email</span></div>
            </div>

            <form onSubmit={handleCredentials} className="space-y-3">
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-[#132452] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#fa8c41]/30 focus:border-[#fa8c41]"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-[#132452] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#fa8c41]/30 focus:border-[#fa8c41]"
              />
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button
                type="submit"
                disabled={credLoading}
                className="w-full py-3 bg-[#132452] text-white rounded-xl font-semibold hover:bg-[#1a2f63] transition disabled:opacity-50"
              >
                {credLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 p-4 bg-[#132452]/5 rounded-xl">
              <p className="text-xs text-[#132452]/70 text-center">
                Access restricted to authorized subcontractors. Contact{' '}
                <a href="mailto:asher@developthesouth.com" className="text-[#fa8c41] hover:underline">
                  asher@developthesouth.com
                </a>{' '}for access.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
