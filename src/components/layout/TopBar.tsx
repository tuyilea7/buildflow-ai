import { Bell, LogOut, ChevronDown, User, HardHat } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useApp } from '../../context/AppContext'
import { ROLE_LABELS, formatDateTime, cn } from '../../lib/utils'

const ROLE_COLORS: Record<string, string> = {
  director:            'bg-indigo-100 text-indigo-700',
  company_admin:       'bg-purple-100 text-purple-700',
  project_manager:     'bg-blue-100 text-blue-700',
  architect:           'bg-sky-100 text-sky-700',
  structural_engineer: 'bg-cyan-100 text-cyan-700',
  civil_engineer:      'bg-teal-100 text-teal-700',
  mep_engineer:        'bg-emerald-100 text-emerald-700',
  quantity_surveyor:   'bg-lime-100 text-lime-700',
  document_controller: 'bg-amber-100 text-amber-700',
  contractor:          'bg-orange-100 text-orange-700',
}

export function TopBar({ title }: { title: string }) {
  const { user, logout } = useAuth()
  const { notifications, markNotificationRead, markAllRead, unreadCount } = useApp()
  const navigate = useNavigate()
  const [showNotifs, setShowNotifs] = useState(false)
  const [showUser,   setShowUser]   = useState(false)

  const myNotifs = user ? notifications.filter(n => n.userId === user.id) : []
  const unread   = user ? unreadCount(user.id) : 0
  const roleColor = user ? (ROLE_COLORS[user.role] ?? 'bg-slate-100 text-slate-700') : ''

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm">

      {/* Page title */}
      <div className="flex items-center gap-2">
        <h1 className="text-base font-bold text-slate-900">{title}</h1>
      </div>

      <div className="flex items-center gap-1.5">

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setShowNotifs(v => !v); setShowUser(false) }}
            className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold leading-none">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-slate-500" />
                  <span className="text-sm font-semibold text-slate-800">Notifications</span>
                  {unread > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 font-bold">{unread}</span>
                  )}
                </div>
                {unread > 0 && user && (
                  <button onClick={() => markAllRead(user.id)} className="text-xs text-blue-600 hover:underline font-medium">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto scrollbar-thin">
                {myNotifs.length === 0 ? (
                  <div className="flex flex-col items-center py-10 gap-2 text-slate-400">
                    <Bell className="w-8 h-8 opacity-30" />
                    <p className="text-sm">No notifications</p>
                  </div>
                ) : (
                  myNotifs.slice(0, 10).map(n => (
                    <button
                      key={n.id}
                      onClick={() => {
                        markNotificationRead(n.id)
                        if (n.documentId) navigate(`/documents/${n.documentId}`)
                        else if (n.projectId) navigate(`/projects/${n.projectId}`)
                        setShowNotifs(false)
                      }}
                      className={cn(
                        'w-full text-left px-4 py-3 hover:bg-slate-50 border-b border-slate-50 last:border-0 transition-colors',
                        !n.read && 'bg-blue-50 hover:bg-blue-50/80'
                      )}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className={cn('w-1.5 h-1.5 rounded-full mt-1.5 shrink-0', !n.read ? 'bg-blue-500' : 'bg-transparent')} />
                        <div>
                          <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-xs text-slate-400 mt-1">{formatDateTime(n.createdAt)}</p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-5 bg-slate-200 mx-1" />

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => { setShowUser(v => !v); setShowNotifs(false) }}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold shadow-sm">
              {user?.name.charAt(0)}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-slate-900 leading-tight">{user?.name}</div>
              <div className={cn('text-xs px-1.5 py-0.5 rounded-full font-medium mt-0.5 inline-block', roleColor)}>
                {user ? ROLE_LABELS[user.role] : ''}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {showUser && (
            <div className="absolute right-0 top-12 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 overflow-hidden">
              {/* User info header */}
              <div className="px-4 py-3.5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-blue-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold">
                    {user?.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 leading-tight">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate max-w-[130px]">{user?.email}</p>
                  </div>
                </div>
              </div>
              <div className="p-1">
                <button
                  onClick={() => { navigate('/profile'); setShowUser(false) }}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-500" />
                  My Profile
                </button>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close */}
      {(showNotifs || showUser) && (
        <div className="fixed inset-0 z-40" onClick={() => { setShowNotifs(false); setShowUser(false) }} />
      )}
    </header>
  )
}
