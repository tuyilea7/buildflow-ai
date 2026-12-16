import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, FileText, ClipboardCheck, Users,
  Settings, BarChart3, Building2, ChevronLeft, ChevronRight,
  Search, HardHat, Ruler, LogOut
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { useAuth } from '../../context/AuthContext'
import { useApp } from '../../context/AppContext'
import { ROLE_LABELS } from '../../lib/utils'
import { useState } from 'react'

interface NavItem {
  to: string
  icon: React.ReactNode
  label: string
  roles?: string[]
  badge?: boolean
}

const NAV: NavItem[] = [
  { to: '/dashboard',  icon: <LayoutDashboard className="w-4 h-4" />, label: 'Dashboard' },
  { to: '/projects',   icon: <Building2        className="w-4 h-4" />, label: 'Projects' },
  { to: '/documents',  icon: <FileText         className="w-4 h-4" />, label: 'Documents' },
  { to: '/reviews',    icon: <ClipboardCheck   className="w-4 h-4" />, label: 'Reviews', badge: true,
    roles: ['project_manager', 'document_controller', 'director', 'company_admin', 'architect', 'structural_engineer', 'civil_engineer', 'mep_engineer'] },
  { to: '/search',     icon: <Search           className="w-4 h-4" />, label: 'AI Search' },
  { to: '/reports',    icon: <BarChart3        className="w-4 h-4" />, label: 'Reports',
    roles: ['director', 'company_admin', 'project_manager'] },
  { to: '/users',      icon: <Users            className="w-4 h-4" />, label: 'Users',
    roles: ['company_admin', 'super_admin'] },
  { to: '/settings',   icon: <Settings         className="w-4 h-4" />, label: 'Settings',
    roles: ['company_admin', 'super_admin'] },
]

// Role → coloured dot
const ROLE_DOTS: Record<string, string> = {
  director:            'bg-indigo-400',
  company_admin:       'bg-purple-400',
  project_manager:     'bg-blue-400',
  architect:           'bg-sky-400',
  structural_engineer: 'bg-cyan-400',
  civil_engineer:      'bg-teal-400',
  mep_engineer:        'bg-emerald-400',
  quantity_surveyor:   'bg-lime-400',
  document_controller: 'bg-amber-400',
  contractor:          'bg-orange-400',
  readonly:            'bg-slate-400',
}

export function Sidebar() {
  const { user, logout } = useAuth()
  const { unreadCount } = useApp()
  const [collapsed, setCollapsed] = useState(false)
  const unread = user ? unreadCount(user.id) : 0

  const visibleNav = NAV.filter(item =>
    !item.roles || (user && item.roles.includes(user.role))
  )

  return (
    <aside className={cn(
      'h-screen flex flex-col transition-all duration-200 shrink-0',
      'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950',
      collapsed ? 'w-14' : 'w-60'
    )}>

      {/* Logo */}
      <div className={cn(
        'flex items-center gap-3 px-4 py-5 border-b border-slate-800/60',
        collapsed && 'justify-center px-0'
      )}>
        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/30">
          <HardHat className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="text-white font-black text-sm leading-tight tracking-tight">BuildFlow AI</div>
            <div className="text-blue-400 text-xs font-medium">Construction DMS</div>
          </div>
        )}
      </div>

      {/* Navigation label */}
      {!collapsed && (
        <div className="px-4 pt-4 pb-1">
          <span className="text-slate-500 text-xs font-semibold uppercase tracking-widest">Navigation</span>
        </div>
      )}

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 scrollbar-thin space-y-0.5">
        {visibleNav.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 relative group',
              collapsed && 'justify-center px-0',
              isActive
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
            )}
            title={collapsed ? item.label : undefined}
          >
            <span className="shrink-0">{item.icon}</span>
            {!collapsed && <span className="flex-1">{item.label}</span>}
            {item.badge && unread > 0 && !collapsed && (
              <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center font-bold">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
            {item.badge && unread > 0 && collapsed && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </NavLink>
        ))}
      </nav>

      {/* Divider */}
      <div className="mx-3 border-t border-slate-800/60" />

      {/* User profile */}
      {user && (
        <div className={cn(
          'px-3 py-3',
          collapsed ? 'flex justify-center' : ''
        )}>
          {!collapsed ? (
            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors">
              <div className="relative shrink-0">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold">
                  {user.name.charAt(0)}
                </div>
                <div className={cn('absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-900', ROLE_DOTS[user.role] ?? 'bg-slate-400')} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-white text-xs font-semibold truncate leading-tight">{user.name}</div>
                <div className="text-slate-400 text-xs truncate">{ROLE_LABELS[user.role]}</div>
              </div>
              <button
                onClick={logout}
                className="p-1.5 rounded-lg hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-colors shrink-0"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-bold cursor-pointer">
                {user.name.charAt(0)}
              </div>
              <div className={cn('absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-900', ROLE_DOTS[user.role] ?? 'bg-slate-400')} />
            </div>
          )}
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="flex items-center justify-center py-3 border-t border-slate-800/60 text-slate-500 hover:text-white hover:bg-slate-800/40 transition-colors"
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed
          ? <ChevronRight className="w-4 h-4" />
          : <div className="flex items-center gap-1.5 text-xs"><ChevronLeft className="w-4 h-4" /><span>Collapse</span></div>
        }
      </button>
    </aside>
  )
}
