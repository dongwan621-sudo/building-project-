import { EXAMPLE_RENDERS } from './exampleRenders'

export type AiToolId =
  | 'shell-design'
  | 'renovation'
  | 'style-transfer'
  | 'furniture-swap'

export interface AiTool {
  id: AiToolId
  title: string
  description: string
  cover: string
  inset?: string
  accent: string
  route: string
}

/** 对齐「AI设计 · 推荐工具」产品稿 */
export const AI_TOOLS: AiTool[] = [
  {
    id: 'shell-design',
    title: '毛坯设计',
    description: '上传毛坯图，AI 快速生成完整装修效果',
    cover: EXAMPLE_RENDERS.livingWabi.src,
    inset: '/tools/shell-bare.svg',
    accent: '#c4783a',
    route: '/ai/shell-design',
  },
  {
    id: 'renovation',
    title: '旧房改造',
    description: '上传旧房照片，AI 快速生成改造方案',
    cover: EXAMPLE_RENDERS.bedroomModern.src,
    inset: EXAMPLE_RENDERS.diningWarm.src,
    accent: '#c4783a',
    route: '/ai/renovation',
  },
  {
    id: 'style-transfer',
    title: '风格转换',
    description: '保留空间布局，一键生成多种风格',
    cover: EXAMPLE_RENDERS.livingNordic.src,
    inset: EXAMPLE_RENDERS.livingWabi.src,
    accent: '#c4783a',
    route: '/ai/style-transfer',
  },
  {
    id: 'furniture-swap',
    title: '家具替换',
    description: '自由更换家具款式，探索更多搭配',
    cover: EXAMPLE_RENDERS.diningWarm.src,
    inset: EXAMPLE_RENDERS.kitchenWood.src,
    accent: '#2f6b5a',
    route: '/ai/furniture-swap',
  },
]

export const FURNITURE_SWAP_OPTIONS = [
  { id: 'sofa', label: '沙发', from: '皮质沙发', to: '布艺沙发' },
  { id: 'chair', label: '单椅', from: '皮椅', to: '毛绒休闲椅' },
  { id: 'table', label: '茶几', from: '大理石茶几', to: '原木茶几' },
  { id: 'lamp', label: '落地灯', from: '金属灯', to: '纸罩暖光灯' },
  { id: 'rug', label: '地毯', from: '深色地毯', to: '浅灰地毯' },
]

export const STYLE_VARIANTS = [
  { id: 'wabi', label: '侘寂原木', src: EXAMPLE_RENDERS.livingWabi.src },
  { id: 'french', label: '法式奶油', src: EXAMPLE_RENDERS.livingNordic.src },
  { id: 'modern', label: '现代轻奢', src: EXAMPLE_RENDERS.bedroomModern.src },
  { id: 'warm', label: '暖光中古', src: EXAMPLE_RENDERS.diningWarm.src },
]

export function getAiTool(id: string | undefined): AiTool | undefined {
  return AI_TOOLS.find((t) => t.id === id)
}
