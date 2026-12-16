/**
 * API client — all calls to the FastAPI backend go through here.
 * Base URL is set via VITE_API_URL environment variable.
 * Falls back to localhost:8000 for local development.
 */

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:8000'

// ─── Token storage ────────────────────────────────────────────────────────────

export function getToken(): string | null {
  return localStorage.getItem('bf_token')
}

export function setToken(token: string): void {
  localStorage.setItem('bf_token', token)
}

export function clearToken(): void {
  localStorage.removeItem('bf_token')
  localStorage.removeItem('bf_user')
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  isFormData = false
): Promise<T> {
  const headers: Record<string, string> = {}
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  if (body && !isFormData) headers['Content-Type'] = 'application/json'

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body
      ? isFormData
        ? (body as FormData)
        : JSON.stringify(body)
      : undefined,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? 'Request failed')
  }

  // 204 No Content
  if (res.status === 204) return undefined as unknown as T
  return res.json() as Promise<T>
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    request<{ access_token: string; user: ApiUser }>('POST', '/auth/login', { email, password }),

  me: () =>
    request<ApiUser>('GET', '/auth/me'),
}

// ─── Users ────────────────────────────────────────────────────────────────────

export const usersApi = {
  list: () =>
    request<ApiUser[]>('GET', '/users'),

  create: (data: { name: string; email: string; password: string; role: string; department: string; phone: string }) =>
    request<ApiUser>('POST', '/users', data),

  update: (id: string, data: Partial<ApiUser & { active: boolean }>) =>
    request<ApiUser>('PATCH', `/users/${id}`, data),
}

// ─── Projects ─────────────────────────────────────────────────────────────────

export const projectsApi = {
  list: () =>
    request<ApiProject[]>('GET', '/projects'),

  get: (id: string) =>
    request<ApiProject>('GET', `/projects/${id}`),

  create: (data: Partial<ApiProject>) =>
    request<ApiProject>('POST', '/projects', data),

  update: (id: string, data: Partial<ApiProject>) =>
    request<ApiProject>('PATCH', `/projects/${id}`, data),
}

// ─── Documents ────────────────────────────────────────────────────────────────

export const documentsApi = {
  list: (projectId?: string) =>
    request<ApiDocument[]>('GET', `/documents${projectId ? `?project_id=${projectId}` : ''}`),

  get: (id: string) =>
    request<ApiDocument>('GET', `/documents/${id}`),

  upload: (formData: FormData) =>
    request<ApiDocument>('POST', '/documents', formData, true),

  submitForReview: (id: string) =>
    request<ApiDocument>('PATCH', `/documents/${id}/submit-review`),

  approve: (id: string) =>
    request<ApiDocument>('PATCH', `/documents/${id}/approve`),

  reject: (id: string, reason: string) => {
    const fd = new FormData()
    fd.append('reason', reason)
    return request<ApiDocument>('PATCH', `/documents/${id}/reject`, fd, true)
  },
}

// ─── Activity ─────────────────────────────────────────────────────────────────

export const activityApi = {
  list: () =>
    request<ApiActivity[]>('GET', '/activity'),
}

// ─── API types (what the backend returns) ────────────────────────────────────

export interface ApiUser {
  id: string
  name: string
  email: string
  role: string
  department: string
  phone: string
  active: boolean
  created_at: string
  last_login?: string
}

export interface ApiProject {
  id: string
  code: string
  name: string
  description: string
  location: string
  client: string
  project_manager_id?: string
  project_manager?: string
  status: string
  start_date: string
  end_date: string
  total_documents: number
  pending_reviews: number
  team_size: number
  disciplines: string[]
  rwanda_district: string
  ruca_permit_number: string
  created_at: string
}

export interface ApiRevision {
  id: string
  document_id: string
  revision_number: string
  uploaded_by: string
  uploaded_by_id: string
  uploaded_at: string
  status: string
  suitability_code: string
  description: string
  file_size: number
  file_name: string
  file_url: string
  comments: string
}

export interface ApiDocument {
  id: string
  project_id: string
  project_name: string
  document_number: string
  iso_document_number: string
  title: string
  description: string
  category: string
  discipline: string
  status: string
  suitability_code: string
  project_stage_code: string
  current_revision: string
  file_name: string
  file_type: string
  file_size: number
  file_url: string
  uploaded_by: string
  uploaded_by_id: string
  uploaded_at: string
  updated_at: string
  tags: string[]
  drawing_number: string
  zone: string
  floor: string
  reviewer_name: string
  approved_by: string
  approved_at?: string
  revisions: ApiRevision[]
}

export interface ApiActivity {
  id: string
  user_id: string
  user_name: string
  action: string
  target: string
  project_id: string
  document_id: string
  created_at: string
}
