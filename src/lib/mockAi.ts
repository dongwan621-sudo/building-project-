import { DEMO_FLOOR_PLAN, STYLE_PRESETS } from '../data/demoFloorPlan'
import { EXAMPLE_RENDERS, pickExampleRender } from '../data/exampleRenders'
import { DEPTH_PIPELINE, detectReviseOp, opLabel, type PipelineOp } from './xianggong'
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
    /暗|轻奢|黑|暖/.test(prompt)
      ? /暖/.test(prompt)
        ? '暖侧窗光'
        : '暖暗氛围光'
      : /明亮|清透|白|通透/.test(prompt)
        ? '漫射自然光'
        : '柔和侧窗光'
  return {
    palette,
    mood,
    furnishings: furnishingsForRoom(roomType),
    styleLabel: example.label,
  }
}

/** 深度出图进度：带阶段文案 */
export async function* simulateDepthPipeline(): AsyncGenerator<{
  progress: number
  label: string
}> {
  for (const step of DEPTH_PIPELINE) {
    await delay(480 + Math.random() * 260)
    yield { progress: step.at, label: step.label }
  }
}

export async function* simulateRevise(op: PipelineOp): AsyncGenerator<{
  progress: number
  label: string
}> {
  const stages =
    op === 'lighting_redraw'
      ? [
          { progress: 25, label: '分析当前光影' },
          { progress: 55, label: '光影重绘中' },
          { progress: 85, label: '统一色温' },
          { progress: 100, label: '重绘完成' },
        ]
      : op === 'texture_enhance'
        ? [
            { progress: 30, label: '细节增强' },
            { progress: 70, label: '质感增强' },
            { progress: 100, label: '增强完成' },
          ]
        : [
            { progress: 20, label: '定位修改区域' },
            { progress: 50, label: '精准重绘' },
            { progress: 80, label: '融合边缘' },
            { progress: 100, label: '重绘完成' },
          ]
  for (const s of stages) {
    await delay(380 + Math.random() * 220)
    yield s
  }
}

function nextVariantImage(
  roomType: string,
  prompt: string,
  tags: string[],
  previousUrl?: string,
): string {
  const primary = pickExampleRender({ roomType, prompt, styleTags: tags }).src
  if (!previousUrl || previousUrl !== primary) return primary
  const pool = Object.values(EXAMPLE_RENDERS)
    .filter((e) => e.roomType === roomType || e.roomType === 'living')
    .map((e) => e.src)
  const alt = pool.find((src) => src !== previousUrl)
  return alt ?? primary
}

export async function createRender(params: {
  roomId: string
  roomName: string
  roomType: string
  prompt: string
  styleRefs: StyleReference[]
  pipeline?: PipelineOp
  parentId?: string
  previousImageUrl?: string
}): Promise<RenderResult> {
  await delay(400)
  const tags = params.styleRefs.flatMap((r) => r.tags)
  const imageUrl = nextVariantImage(
    params.roomType,
    params.prompt,
    tags,
    params.previousImageUrl,
  )
  const pipeline = params.pipeline ?? 'depth_render'
  return {
    id: `rd-${Date.now()}`,
    title: `${params.roomName}效果图`,
    roomId: params.roomId,
    roomName: params.roomName,
    prompt: params.prompt,
    styleIds: params.styleRefs.map((s) => s.id),
    imageUrl,
    referenceUrl: params.styleRefs[0]?.dataUrl,
    pipeline,
    parentId: params.parentId,
    preview: buildRenderPreview(params.roomType, params.styleRefs, params.prompt),
    status: 'ready',
    createdAt: Date.now(),
  }
}

export function assistantReply(userText: string): ChatMessage {
  const op = detectReviseOp(userText)
  let content: string
  if (op === 'lighting_redraw') {
    content = `收到。我会用「${opLabel(op)}」调整光影色温，户型墙体与开间尺寸保持不变。`
  } else if (op === 'precise_redraw') {
    content = `明白。会走「${opLabel(op)}」只改你提到的软装/材质，空间结构继续锁定。`
  } else if (op === 'texture_enhance') {
    content = `好的，启动「${opLabel(op)}」，提升材质细节与清晰度。`
  } else if (op === 'depth_render') {
    content =
      '会把你喜欢的参考图，按我家三维空间做「深度出图」：先锁结构，再迁移风格。'
  } else {
    content =
      '可以继续说哪里不合适，例如「光线再暖」「沙发换布艺」。我会按仙宫式工作流局部修改。'
  }
  return {
    id: `m-${Date.now()}`,
    role: 'assistant',
    content,
    createdAt: Date.now(),
  }
}

export function welcomeMessage(): ChatMessage {
  return {
    id: 'm-welcome',
    role: 'assistant',
    content:
      '整屋扫描已得到 CAD / 三维结构。请选择空间类型与家具需求，点选或上传喜欢的参考图，点「生成」自动出空间效果图；不满意再对话修改。',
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

/** 网上看到的示例灵感图（演示收藏） */
export const WEB_INSPIRATIONS = [
  {
    id: 'insp-wabi',
    name: '网上收藏 · 侘寂客厅',
    src: EXAMPLE_RENDERS.livingWabi.src,
    tags: ['原木', '留白', '自然光'],
  },
  {
    id: 'insp-nordic',
    name: '网上收藏 · 北欧客厅',
    src: EXAMPLE_RENDERS.livingNordic.src,
    tags: ['浅色', '简洁', '织物'],
  },
  {
    id: 'insp-kitchen',
    name: '网上收藏 · 原木厨房',
    src: EXAMPLE_RENDERS.kitchenWood.src,
    tags: ['原木', '石材'],
  },
  {
    id: 'insp-dining',
    name: '网上收藏 · 暖光餐厅',
    src: EXAMPLE_RENDERS.diningWarm.src,
    tags: ['胡桃木', '暖光'],
  },
]
