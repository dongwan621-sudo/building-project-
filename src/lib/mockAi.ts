import { DEMO_FLOOR_PLAN, STYLE_PRESETS } from '../data/demoFloorPlan'
import { pickExampleRender } from '../data/exampleRenders'
import type {
  ChatMessage,
  FloorPlan,
  RenderPreview,
  RenderResult,
  StyleReference,
} from '../types'

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

export async function* simulateScan(): AsyncGenerator<number> {
  const steps = [8, 18, 32, 47, 61, 74, 86, 94, 100]
  for (const p of steps) {
    await delay(380 + Math.random() * 220)
    yield p
  }
}

export async function generateFloorPlanFromScan(): Promise<FloorPlan> {
  await delay(900)
  return {
    ...DEMO_FLOOR_PLAN,
    id: `fp-${Date.now()}`,
    name: `扫描户型 · ${DEMO_FLOOR_PLAN.totalAreaSqm}㎡`,
  }
}

function pickPalette(refs: StyleReference[]): [string, string, string] {
  if (refs.length === 0) {
    return STYLE_PRESETS[0].palette
  }
  const preset = STYLE_PRESETS.find((p) =>
    refs.some((r) => r.tags.some((t) => p.tags.includes(t))),
  )
  return preset?.palette ?? STYLE_PRESETS[1].palette
}

function furnishingsForRoom(roomType: string): string[] {
  switch (roomType) {
    case 'living':
      return ['布艺沙发', '茶几', '落地灯', '电视柜']
    case 'bedroom':
      return ['床具', '床头柜', '衣柜', '窗帘']
    case 'kitchen':
      return ['橱柜', '岛台', '吊灯']
    case 'dining':
      return ['餐桌', '餐椅', '吊灯']
    case 'bathroom':
      return ['洗手台', '镜柜', '淋浴']
    default:
      return ['软装陈设']
  }
}

export function buildRenderPreview(
  roomType: string,
  refs: StyleReference[],
  prompt: string,
): RenderPreview {
  const palette = pickPalette(refs)
  const example = pickExampleRender({
    roomType,
    prompt,
    styleTags: refs.flatMap((r) => r.tags),
  })
  const mood =
    /暗|轻奢|黑/.test(prompt)
      ? '暖暗氛围光'
      : /明亮|清透|白/.test(prompt)
        ? '漫射自然光'
        : '柔和侧窗光'
  return {
    palette,
    mood,
    furnishings: furnishingsForRoom(roomType),
    styleLabel: example.label,
  }
}

export async function* simulateRender(): AsyncGenerator<number> {
  for (const p of [12, 28, 45, 63, 78, 91, 100]) {
    await delay(420 + Math.random() * 280)
    yield p
  }
}

export async function createRender(params: {
  roomId: string
  roomName: string
  roomType: string
  prompt: string
  styleRefs: StyleReference[]
}): Promise<RenderResult> {
  await delay(600)
  const example = pickExampleRender({
    roomType: params.roomType,
    prompt: params.prompt,
    styleTags: params.styleRefs.flatMap((r) => r.tags),
  })
  return {
    id: `rd-${Date.now()}`,
    title: `${params.roomName}效果图`,
    roomId: params.roomId,
    roomName: params.roomName,
    prompt: params.prompt,
    styleIds: params.styleRefs.map((s) => s.id),
    imageUrl: example.src,
    preview: buildRenderPreview(params.roomType, params.styleRefs, params.prompt),
    status: 'ready',
    createdAt: Date.now(),
  }
}

const ASSISTANT_REPLIES: Array<(ctx: string) => string> = [
  (ctx) =>
    `已理解你的偏好。我会在当前三维空间上叠加「${ctx || '参考图'}」的材质与光影，保留户型尺寸不变。`,
  () =>
    '建议客厅主墙用微水泥或暖灰涂料，地面保持原木色，对比会更干净。要我按这个方向出一张效果图吗？',
  () =>
    '沙发区可以换成低矮布艺组合，让窗边采光更通透。你也可以再上传一张喜欢的客厅照片。',
  (ctx) =>
    `收到：「${ctx}」。我会调整软装色温与陈设密度，并生成对应空间效果图。`,
]

export function assistantReply(userText: string): ChatMessage {
  const pick = ASSISTANT_REPLIES[Math.floor(Math.random() * ASSISTANT_REPLIES.length)]
  const snippet = userText.slice(0, 24)
  return {
    id: `m-${Date.now()}`,
    role: 'assistant',
    content: pick(snippet),
    createdAt: Date.now(),
  }
}

export function welcomeMessage(): ChatMessage {
  return {
    id: 'm-welcome',
    role: 'assistant',
    content:
      '你好，我是宅境空间助手。上传喜欢的空间效果图，或直接告诉我想要的风格，我会基于已生成的三维户型出效果图。',
    createdAt: Date.now(),
  }
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
