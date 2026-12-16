import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import {
  Eye, EyeOff, Lock, Mail,
  HardHat, FileCheck, Users, Layers,
  ShieldCheck, GitBranch, Building
} from 'lucide-react'

const QUICK_LOGINS = [
  { email: 'edgar@buildflow.rw',    label: 'Director / Boss',       icon: '👔', color: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
  { email: 'admin@buildflow.rw',    label: 'Company Admin',         icon: '🔧', color: 'bg-purple-50 border-purple-200 text-purple-700' },
  { email: 'alice@buildflow.rw',    label: 'Project Manager',       icon: '📋', color: 'bg-blue-50 border-blue-200 text-blue-700' },
  { email: 'jeanpaul@buildflow.rw', label: 'Architect',             icon: '📐', color: 'bg-sky-50 border-sky-200 text-sky-700' },
  { email: 'marie@buildflow.rw',    label: 'Structural Engineer',   icon: '🏗️', color: 'bg-cyan-50 border-cyan-200 text-cyan-700' },
  { email: 'grace@buildflow.rw',    label: 'Document Controller',   icon: '📄', color: 'bg-amber-50 border-amber-200 text-amber-700' },
]

const FEATURES = [
  { icon: FileCheck,   label: 'ISO 19650 Document Workflows',       desc: 'Full revision control and suitability codes' },
  { icon: Users,       label: 'Role-Based Team Access',             desc: 'Director, PM, Engineers, Contractors' },
  { icon: Layers,      label: 'Multi-Discipline Management',        desc: 'Arch, Structural, Civil, MEP, Cost' },
  { icon: ShieldCheck, label: 'Approval & Review Workflows',        desc: 'Submit → Review → Approve / Reject' },
  { icon: GitBranch,   label: 'Full Revision History',              desc: 'Every version, every change, logged' },
  { icon: Building,    label: 'Rwanda Construction Standards',      desc: 'RBC, RUCA, ERB compliance built-in' },
]

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [quickLoading, setQuickLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (result.ok) navigate('/dashboard')
    else setError(result.error ?? 'Login failed.')
  }

  async function quickLogin(qEmail: string) {
    setQuickLoading(qEmail)
    const result = await login(qEmail, 'password')
    setQuickLoading(null)
    if (result.ok) navigate('/dashboard')
    else setError(result.error ?? 'Login failed.')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">

      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
      }} />

      <div className="w-full max-w-5xl relative z-10">

        {/* Top branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <HardHat className="w-7 h-7 text-white" />
            </div>
            <div className="text-left">
              <div className="text-white font-black text-2xl tracking-tight leading-none">BuildFlow AI</div>
              <div className="text-blue-300 text-sm font-medium">Construction Document Management System</div>
            </div>
          </div>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            ISO 19650-compliant BIM document platform for Rwanda's construction industry
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">

          {/* Left — Features */}
          <div className="lg:col-span-2 space-y-3">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-4">Platform Features</p>
            {FEATURES.map(f => (
              <div key={f.label} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/8 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0">
                  <f.icon className="w-4 h-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-white text-xs font-semibold leading-tight">{f.label}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Right — Login form */}
          <div className="lg:col-span-3 bg-white rounded-2xl shadow-2xl overflow-hidden">

            {/* Form header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
              <h2 className="text-white font-bold text-xl">Sign In to Your Account</h2>
              <p className="text-blue-200 text-sm mt-1">Enter your credentials to access the platform</p>
            </div>

            <div className="p-8">
              {error && (
                <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2">
                  <span className="shrink-0">⚠️</span> {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="yourname@buildflow.rw"
                  autoComplete="username"
                  icon={<Mail className="w-4 h-4" />}
                  required
                />
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-slate-700">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPw ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                    <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" loading={loading} className="w-full" size="lg">
                  Sign In to BuildFlow AI
                </Button>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-slate-400 font-medium">Quick Demo Access</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              {/* Quick login buttons */}
              <div className="grid grid-cols-2 gap-2">
                {QUICK_LOGINS.map(ql => (
                  <button
                    key={ql.email}
                    onClick={() => quickLogin(ql.email)}
                    disabled={!!quickLoading}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition-all hover:scale-[1.02] active:scale-100 disabled:opacity-50 ${ql.color}`}
                  >
                    <span className="text-base shrink-0">{ql.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{ql.label}</div>
                      <div className="text-xs opacity-70 truncate">{ql.email.split('@')[0]}</div>
                    </div>
                    {quickLoading === ql.email && (
                      <svg className="animate-spin h-3.5 w-3.5 ml-auto shrink-0" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
              <p className="text-center text-xs text-slate-400 mt-3">All demo accounts use password: <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono">password</code></p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-slate-500 text-xs">
          BuildFlow AI · Construction Document Management · ISO 19650 · Rwanda
        </div>
      </div>
    </div>
  )
}
