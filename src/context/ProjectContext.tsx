import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { welcomeMessage } from '../lib/mockAi'
import type {
  ChatMessage,
  FloorPlan,
  ProjectState,
  RenderResult,
  StyleReference,
  WorkflowStep,
} from '../types'

interface ProjectContextValue {
  project: ProjectState
  setStep: (step: WorkflowStep) => void
  setScanProgress: (n: number) => void
  completeScan: (plan: FloorPlan) => void
  selectRoom: (roomId: string | null) => void
  addStyleRef: (ref: StyleReference) => void
  removeStyleRef: (id: string) => void
  addMessage: (msg: ChatMessage) => void
  addRender: (render: RenderResult) => void
  updateRender: (id: string, patch: Partial<RenderResult>) => void
  setActiveRender: (id: string | null) => void
  resetProject: () => void
}

const ProjectContext = createContext<ProjectContextValue | null>(null)

function createInitial(): ProjectState {
  return {
    id: `proj-${Date.now()}`,
    title: '我的新家',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    step: 'home',
    scanProgress: 0,
    scanComplete: false,
    floorPlan: null,
    selectedRoomId: null,
    styleRefs: [],
    messages: [welcomeMessage()],
    renders: [],
    activeRenderId: null,
  }
}

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [project, setProject] = useState<ProjectState>(createInitial)

  const touch = useCallback(
    (updater: (prev: ProjectState) => ProjectState) => {
      setProject((prev) => ({ ...updater(prev), updatedAt: Date.now() }))
    },
    [],
  )

  const setStep = useCallback(
    (step: WorkflowStep) => touch((p) => ({ ...p, step })),
    [touch],
  )

  const setScanProgress = useCallback(
    (n: number) => touch((p) => ({ ...p, scanProgress: n })),
    [touch],
  )

  const completeScan = useCallback(
    (plan: FloorPlan) =>
      touch((p) => ({
        ...p,
        scanComplete: true,
        scanProgress: 100,
        floorPlan: plan,
        selectedRoomId: plan.rooms[0]?.id ?? null,
        step: 'floorplan',
      })),
    [touch],
  )

  const selectRoom = useCallback(
    (roomId: string | null) => touch((p) => ({ ...p, selectedRoomId: roomId })),
    [touch],
  )

  const addStyleRef = useCallback(
    (ref: StyleReference) =>
      touch((p) => ({ ...p, styleRefs: [ref, ...p.styleRefs].slice(0, 12) })),
    [touch],
  )

  const removeStyleRef = useCallback(
    (id: string) =>
      touch((p) => ({
        ...p,
        styleRefs: p.styleRefs.filter((r) => r.id !== id),
      })),
    [touch],
  )

  const addMessage = useCallback(
    (msg: ChatMessage) =>
      touch((p) => ({ ...p, messages: [...p.messages, msg] })),
    [touch],
  )

  const addRender = useCallback(
    (render: RenderResult) =>
      touch((p) => ({
        ...p,
        renders: [render, ...p.renders],
        activeRenderId: render.id,
      })),
    [touch],
  )

  const updateRender = useCallback(
    (id: string, patch: Partial<RenderResult>) =>
      touch((p) => ({
        ...p,
        renders: p.renders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      })),
    [touch],
  )

  const setActiveRender = useCallback(
    (id: string | null) => touch((p) => ({ ...p, activeRenderId: id })),
    [touch],
  )

  const resetProject = useCallback(() => setProject(createInitial()), [])

  const value = useMemo(
    () => ({
      project,
      setStep,
      setScanProgress,
      completeScan,
      selectRoom,
      addStyleRef,
      removeStyleRef,
      addMessage,
      addRender,
      updateRender,
      setActiveRender,
      resetProject,
    }),
    [
      project,
      setStep,
      setScanProgress,
      completeScan,
      selectRoom,
      addStyleRef,
      removeStyleRef,
      addMessage,
      addRender,
      updateRender,
      setActiveRender,
      resetProject,
    ],
  )

  return (
    <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
  )
}

export function useProject() {
  const ctx = useContext(ProjectContext)
  if (!ctx) throw new Error('useProject must be used within ProjectProvider')
  return ctx
}
