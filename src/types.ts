export type WorkflowStep =
  | 'home'
  | 'scan'
  | 'floorplan'
  | 'space3d'
  | 'studio'
  | 'renders'

export type RoomType =
  | 'living'
  | 'bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'balcony'
  | 'dining'
  | 'hallway'

export interface Point2D {
  x: number
  y: number
}

export interface Wall {
  id: string
  from: Point2D
  to: Point2D
  thickness: number
}

export interface Room {
  id: string
  name: string
  type: RoomType
  polygon: Point2D[]
  areaSqm: number
  floorFinish?: string
}

export interface Dimension {
  id: string
  from: Point2D
  to: Point2D
  label: string
  offset: number
}

export interface FloorPlan {
  id: string
  name: string
  unit: 'mm' | 'm'
  scale: number
  rooms: Room[]
  walls: Wall[]
  dimensions: Dimension[]
  totalAreaSqm: number
  ceilingHeightM: number
}

export interface StyleReference {
  id: string
  name: string
  dataUrl: string
  tags: string[]
  uploadedAt: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  createdAt: number
  attachments?: string[]
}

export type RenderPipeline =
  | 'depth_render'
  | 'lighting_redraw'
  | 'precise_redraw'
  | 'texture_enhance'

export interface RenderResult {
  id: string
  title: string
  roomId: string
  roomName: string
  prompt: string
  styleIds: string[]
  /** 示例/生成得到的空间效果图地址 */
  imageUrl?: string
  /** 用户上传的喜欢的效果参考图 */
  referenceUrl?: string
  pipeline?: RenderPipeline
  parentId?: string
  preview: RenderPreview
  status: 'queued' | 'generating' | 'ready' | 'failed'
  createdAt: number
}

export interface RenderPreview {
  palette: [string, string, string]
  mood: string
  furnishings: string[]
  styleLabel?: string
}

export interface ProjectState {
  id: string
  title: string
  createdAt: number
  updatedAt: number
  step: WorkflowStep
  scanProgress: number
  scanComplete: boolean
  floorPlan: FloorPlan | null
  selectedRoomId: string | null
  styleRefs: StyleReference[]
  messages: ChatMessage[]
  renders: RenderResult[]
  activeRenderId: string | null
}
