import { useState, useEffect } from 'react'
import {
  Users, Plus, Search, Shield, UserCheck,
  UserX, Mail, Phone, Building2, Edit
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Card, CardBody } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { ROLE_LABELS, formatDate, cn } from '../lib/utils'
import { usersApi, type ApiUser } from '../lib/api'
import type { UserRole } from '../types'

const ROLE_OPTS = [
  { value: 'all', label: 'All Roles' },
  ...Object.entries(ROLE_LABELS).map(([v, l]) => ({ value: v, label: l }))
]

const ROLE_COLORS: Record<UserRole, string> = {
  super_admin: 'bg-red-100 text-red-700',
  company_admin: 'bg-purple-100 text-purple-700',
  director: 'bg-indigo-100 text-indigo-700',
  project_manager: 'bg-blue-100 text-blue-700',
  architect: 'bg-sky-100 text-sky-700',
  civil_engineer: 'bg-teal-100 text-teal-700',
  structural_engineer: 'bg-cyan-100 text-cyan-700',
  mep_engineer: 'bg-emerald-100 text-emerald-700',
  quantity_surveyor: 'bg-lime-100 text-lime-700',
  document_controller: 'bg-amber-100 text-amber-700',
  contractor: 'bg-orange-100 text-orange-700',
  readonly: 'bg-slate-100 text-slate-600',
}

export function UsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<ApiUser[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [showCreate, setShowCreate] = useState(false)
  const [editUser, setEditUser] = useState<ApiUser | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '', email: '', password: 'password',
    role: 'readonly' as UserRole, department: '', phone: '',
  })

  // Load users from real API
  useEffect(() => {
    usersApi.list()
      .then(data => setUsers(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(u => {
    const q = search.toLowerCase()
    const matchSearch = !q || u.name.toLowerCase().includes(q)
      || u.email.toLowerCase().includes(q)
      || u.department.toLowerCase().includes(q)
    const matchRole = roleFilter === 'all' || u.role === roleFilter
    return matchSearch && matchRole
  })

  const active   = users.filter(u => u.active).length
  const inactive = users.filter(u => !u.active).length

  function resetForm() {
    setForm({ name: '', email: '', password: 'password', role: 'readonly', department: '', phone: '' })
    setError('')
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const created = await usersApi.create({
        name:       form.name,
        email:      form.email,
        password:   form.password || 'password',
        role:       form.role,
        department: form.department,
        phone:      form.phone,
      })
      setUsers(prev => [...prev, created])
      setShowCreate(false)
      resetForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user')
    } finally {
      setSaving(false)
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editUser) return
    setError('')
    setSaving(true)
    try {
      const updated = await usersApi.update(editUser.id, {
        name:       form.name,
        email:      form.email,
        role:       form.role,
        department: form.department,
        phone:      form.phone,
      })
      setUsers(prev => prev.map(u => u.id === editUser.id ? updated : u))
      setEditUser(null)
      resetForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user')
    } finally {
      setSaving(false)
    }
  }

  function openEdit(u: ApiUser) {
    setForm({ name: u.name, email: u.email, password: '', role: u.role as UserRole, department: u.department, phone: u.phone ?? '' })
    setEditUser(u)
  }

  async function toggleActive(u: ApiUser) {
    if (u.id === currentUser?.id) return
    try {
      const updated = await usersApi.update(u.id, { active: !u.active })
      setUsers(prev => prev.map(x => x.id === u.id ? updated : x))
    } catch { /* ignore */ }
  }

  const roleOptsForForm = Object.entries(ROLE_LABELS).map(([v, l]) => ({ value: v, label: l }))

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <div className="text-sm text-slate-500">Loading users...</div>
    </div>
  )

  return (
    <div className="space-y-5 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">User Management</h2>
          <p className="text-sm text-slate-500">{active} active · {inactive} inactive · {users.length} total</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={() => setShowCreate(true)}>
          Add User
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <Input
          placeholder="Search users..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          icon={<Search className="w-4 h-4" />}
          className="w-64"
        />
        <select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {ROLE_OPTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* User grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="w-12 h-12" />}
          title="No users found"
          description="Try adjusting your search or role filter."
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(u => (
            <Card key={u.id} className={cn(!u.active && 'opacity-60')}>
              <CardBody>
                <div className="flex items-start gap-3">
                  <div className={cn('w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0', u.active ? 'bg-blue-500' : 'bg-slate-400')}>
                    {u.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{u.name}</p>
                        <Badge className={cn('mt-0.5', ROLE_COLORS[u.role as UserRole])}>{ROLE_LABELS[u.role as UserRole]}</Badge>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => openEdit(u)} className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="Edit user">
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        {u.id !== currentUser?.id && (
                          <button
                            onClick={() => toggleActive(u)}
                            className={cn('p-1 rounded transition-colors', u.active ? 'hover:bg-red-50 text-slate-400 hover:text-red-500' : 'hover:bg-green-50 text-slate-400 hover:text-green-500')}
                            title={u.active ? 'Deactivate' : 'Activate'}
                          >
                            {u.active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500"><Mail className="w-3 h-3 shrink-0" /><span className="truncate">{u.email}</span></div>
                      {u.phone && <div className="flex items-center gap-1.5 text-xs text-slate-500"><Phone className="w-3 h-3 shrink-0" /><span>{u.phone}</span></div>}
                      <div className="flex items-center gap-1.5 text-xs text-slate-500"><Building2 className="w-3 h-3 shrink-0" /><span>{u.department}</span></div>
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                      <span className={cn('text-xs font-medium', u.active ? 'text-green-600' : 'text-red-500')}>{u.active ? 'Active' : 'Inactive'}</span>
                      {u.last_login && <span className="text-xs text-slate-400">Last seen {formatDate(u.last_login)}</span>}
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      {[{ open: showCreate, isEdit: false }, { open: !!editUser, isEdit: true }].map(({ open, isEdit }) => (
        <Modal
          key={isEdit ? 'edit' : 'create'}
          open={open}
          onClose={() => { isEdit ? setEditUser(null) : setShowCreate(false); resetForm() }}
          title={isEdit ? `Edit User — ${editUser?.name}` : 'Add New User'}
          size="md"
          footer={
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => { isEdit ? setEditUser(null) : setShowCreate(false); resetForm() }}>Cancel</Button>
              <Button form={isEdit ? 'edit-user-form' : 'create-user-form'} type="submit" loading={saving}>
                {isEdit ? 'Save Changes' : 'Add User'}
              </Button>
            </div>
          }
        >
          <form id={isEdit ? 'edit-user-form' : 'create-user-form'} onSubmit={isEdit ? handleEdit : handleCreate} className="space-y-4">
            {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
            <Input label="Full Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Alice Uwimana" required />
            <Input label="Email Address *" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="alice@buildflow.rw" required />
            {!isEdit && (
              <Input label="Password *" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Minimum 6 characters" required />
            )}
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Role *</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as UserRole }))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {roleOptsForForm.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <Input label="Department" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="e.g. Architecture" />
            <Input label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+250 788 000 000" />
            {!isEdit && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700">
                  <Shield className="w-3.5 h-3.5 inline mr-1" />
                  The user will log in with this email and password.
                </p>
              </div>
            )}
          </form>
        </Modal>
      ))}
    </div>
  )
}
