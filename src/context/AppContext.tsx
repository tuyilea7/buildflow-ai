import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import type {
  Document, Project, ReviewTask, Notification, ActivityEvent,
  ProjectStage, BIMExecutionPlan, CoordinationIssue, DocumentStatus
} from '../types'
import {
  PROJECT_STAGES as initStages,
  BIM_EXECUTION_PLANS as initBEPs,
  COORDINATION_ISSUES as initIssues,
} from '../data/mockData'
import {
  projectsApi, documentsApi, activityApi, usersApi,
  type ApiProject, type ApiDocument, type ApiActivity, type ApiUser
} from '../lib/api'
import { useAuth } from './AuthContext'

// ─── Converters: API shape → frontend type ────────────────────────────────────

function toProject(p: ApiProject): Project {
  return {
    id:               p.id,
    code:             p.code,
    name:             p.name,
    description:      p.description,
    location:         p.location,
    client:           p.client,
    projectManager:   p.project_manager ?? '',
    projectManagerId: p.project_manager_id ?? '',
    status:           p.status as Project['status'],
    startDate:        p.start_date,
    endDate:          p.end_date,
    totalDocuments:   p.total_documents,
    pendingReviews:   p.pending_reviews,
    teamSize:         p.team_size,
    disciplines:      p.disciplines,
    createdAt:        p.created_at,
    rwandaDistrict:   p.rwanda_district,
    rucaPermitNumber: p.ruca_permit_number,
  }
}

function toDocument(d: ApiDocument): Document {
  return {
    id:                 d.id,
    projectId:          d.project_id,
    projectName:        d.project_name,
    documentNumber:     d.document_number,
    isoDocumentNumber:  d.iso_document_number,
    title:              d.title,
    description:        d.description,
    category:           d.category as Document['category'],
    discipline:         d.discipline as Document['discipline'],
    status:             d.status as DocumentStatus,
    suitabilityCode:    d.suitability_code as Document['suitabilityCode'],
    projectStageCode:   d.project_stage_code as Document['projectStageCode'],
    currentRevision:    d.current_revision,
    fileName:           d.file_name,
    fileType:           d.file_type,
    fileSize:           d.file_size,
    fileUrl:            d.file_url,
    uploadedBy:         d.uploaded_by,
    uploadedById:       d.uploaded_by_id,
    uploadedAt:         d.uploaded_at,
    updatedAt:          d.updated_at,
    tags:               d.tags ?? [],
    drawingNumber:      d.drawing_number,
    zone:               d.zone,
    floor:              d.floor,
    reviewerName:       d.reviewer_name,
    approvedBy:         d.approved_by,
    approvedAt:         d.approved_at,
    revisions: (d.revisions ?? []).map(r => ({
      id:              r.id,
      documentId:      r.document_id,
      revisionNumber:  r.revision_number,
      uploadedBy:      r.uploaded_by,
      uploadedById:    r.uploaded_by_id,
      uploadedAt:      r.uploaded_at,
      status:          r.status as DocumentStatus,
      suitabilityCode: r.suitability_code as Document['suitabilityCode'],
      description:     r.description,
      fileSize:        r.file_size,
      fileName:        r.file_name,
      fileUrl:         r.file_url,
      comments:        r.comments,
    })),
  }
}

function toActivity(a: ApiActivity): ActivityEvent {
  return {
    id:         a.id,
    userId:     a.user_id,
    userName:   a.user_name,
    action:     a.action,
    target:     a.target,
    projectId:  a.project_id,
    documentId: a.document_id,
    createdAt:  a.created_at,
  }
}

// ─── Context interface ────────────────────────────────────────────────────────

interface AppContextValue {
  documents:          Document[]
  projects:           Project[]
  reviewTasks:        ReviewTask[]
  notifications:      Notification[]
  activity:           ActivityEvent[]
  fileStore:          Record<string, File>
  projectStages:      ProjectStage[]
  bimExecutionPlans:  BIMExecutionPlan[]
  coordinationIssues: CoordinationIssue[]
  loading:            boolean
  refreshDocuments:   () => Promise<void>
  refreshProjects:    () => Promise<void>
  addDocument:        (doc: Document, file?: File) => void
  updateDocument:     (id: string, updates: Partial<Document>) => void
  addProject:         (project: Project) => void
  updateProject:      (id: string, updates: Partial<Project>) => void
  approveProject:     (projectId: string, userId: string, userName: string) => Promise<void>
  markNotificationRead: (id: string) => void
  markAllRead:        (userId: string) => void
  approveDocument:    (docId: string, userId: string, userName: string) => Promise<void>
  rejectDocument:     (docId: string, userId: string, userName: string, reason: string) => Promise<void>
  submitForReview:    (docId: string) => Promise<void>
  unreadCount:        (userId: string) => number
  saveBEP:            (bep: BIMExecutionPlan) => void
  addCoordinationIssue: (issue: CoordinationIssue) => void
  updateCoordinationIssue: (id: string, updates: Partial<CoordinationIssue>) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()

  const [documents,          setDocuments]          = useState<Document[]>([])
  const [projects,           setProjects]           = useState<Project[]>([])
  const [reviewTasks,        setReviewTasks]        = useState<ReviewTask[]>([])
  const [notifications,      setNotifications]      = useState<Notification[]>([])
  const [activity,           setActivity]           = useState<ActivityEvent[]>([])
  const [projectStages,      setProjectStages]      = useState<ProjectStage[]>(initStages)
  const [bimExecutionPlans,  setBimExecutionPlans]  = useState<BIMExecutionPlan[]>(initBEPs)
  const [coordinationIssues, setCoordinationIssues] = useState<CoordinationIssue[]>(initIssues)
  const [fileStore,          setFileStore]          = useState<Record<string, File>>({})
  const [loading,            setLoading]            = useState(false)

  // ── Load data from API when user logs in ──────────────────────────────────
  const refreshProjects = useCallback(async () => {
    try {
      const data = await projectsApi.list()
      setProjects(data.map(toProject))
    } catch { /* ignore */ }
  }, [])

  const refreshDocuments = useCallback(async () => {
    try {
      const data = await documentsApi.list()
      setDocuments(data.map(toDocument))
    } catch { /* ignore */ }
  }, [])

  const refreshActivity = useCallback(async () => {
    try {
      const data = await activityApi.list()
      setActivity(data.map(toActivity))
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return
    setLoading(true)
    Promise.all([refreshProjects(), refreshDocuments(), refreshActivity()])
      .finally(() => setLoading(false))
  }, [isAuthenticated])

  // ── Project actions ───────────────────────────────────────────────────────

  const addProject = useCallback((project: Project) => {
    setProjects(prev => [project, ...prev])
  }, [])

  const updateProject = useCallback((id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))
  }, [])

  const approveProject = useCallback(async (projectId: string, _userId: string, _userName: string) => {
    const updated = await projectsApi.update(projectId, { status: 'active' } as Partial<ApiProject>)
    setProjects(prev => prev.map(p => p.id === projectId ? toProject(updated) : p))
    await refreshActivity()
  }, [refreshActivity])

  // ── Document actions ──────────────────────────────────────────────────────

  const addDocument = useCallback((doc: Document, file?: File) => {
    setDocuments(prev => [doc, ...prev])
    if (file) setFileStore(prev => ({ ...prev, [doc.id]: file }))
    setProjects(prev => prev.map(p =>
      p.id === doc.projectId ? { ...p, totalDocuments: (p.totalDocuments || 0) + 1 } : p
    ))
  }, [])

  const updateDocument = useCallback((id: string, updates: Partial<Document>) => {
    setDocuments(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d))
  }, [])

  const submitForReview = useCallback(async (docId: string) => {
    const updated = await documentsApi.submitForReview(docId)
    setDocuments(prev => prev.map(d => d.id === docId ? toDocument(updated) : d))
    await refreshActivity()
  }, [refreshActivity])

  const approveDocument = useCallback(async (docId: string, _userId: string, _userName: string) => {
    const updated = await documentsApi.approve(docId)
    setDocuments(prev => prev.map(d => d.id === docId ? toDocument(updated) : d))
    await refreshActivity()
  }, [refreshActivity])

  const rejectDocument = useCallback(async (docId: string, _userId: string, _userName: string, reason: string) => {
    const updated = await documentsApi.reject(docId, reason)
    setDocuments(prev => prev.map(d => d.id === docId ? toDocument(updated) : d))
    await refreshActivity()
  }, [refreshActivity])

  // ── Notifications (local only for now) ───────────────────────────────────

  const markNotificationRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
  }, [])

  const markAllRead = useCallback((userId: string) => {
    setNotifications(prev => prev.map(n => n.userId === userId ? { ...n, read: true } : n))
  }, [])

  const unreadCount = useCallback((userId: string) =>
    notifications.filter(n => n.userId === userId && !n.read).length,
    [notifications])

  // ── BEP / Coordination (local for now) ───────────────────────────────────

  const saveBEP = useCallback((bep: BIMExecutionPlan) => {
    setBimExecutionPlans(prev => {
      const exists = prev.find(b => b.id === bep.id)
      if (exists) return prev.map(b => b.id === bep.id ? bep : b)
      return [...prev, bep]
    })
  }, [])

  const addCoordinationIssue = useCallback((issue: CoordinationIssue) => {
    setCoordinationIssues(prev => [issue, ...prev])
  }, [])

  const updateCoordinationIssue = useCallback((id: string, updates: Partial<CoordinationIssue>) => {
    setCoordinationIssues(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i))
  }, [])

  return (
    <AppContext.Provider value={{
      documents, projects, reviewTasks, notifications, activity, fileStore,
      projectStages, bimExecutionPlans, coordinationIssues, loading,
      refreshDocuments, refreshProjects,
      addDocument, updateDocument, addProject, updateProject, approveProject,
      markNotificationRead, markAllRead,
      approveDocument, rejectDocument, submitForReview,
      unreadCount, saveBEP, addCoordinationIssue, updateCoordinationIssue,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
