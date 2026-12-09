/**
 * 仙宫 / TurbuLAB 风格工作流映射（演示层）
 * 真实环境可替换为 ComfyUI API：深度出图、光影重绘、精准重绘等。
 */

export type PipelineOp =
  | 'depth_render'
  | 'lighting_redraw'
  | 'precise_redraw'
  | 'texture_enhance'

export interface PipelineStep {
  key: string
  label: string
  at: number
}

export const DEPTH_PIPELINE: PipelineStep[] = [
  { key: 'depth', label: '提取空间深度', at: 18 },
  { key: 'structure', label: '锁定我家户型结构', at: 38 },
  { key: 'style', label: '迁移参考图材质光影', at: 62 },
  { key: 'compose', label: '深度出图合成', at: 82 },
  { key: 'done', label: '成图完成', at: 100 },
]

export const REVISE_CHIPS = [
  { id: 'sofa-color', label: '换沙发颜色', op: 'precise_redraw' as const, hint: '精准重绘' },
  { id: 'floor-wood', label: '地面改木地板', op: 'precise_redraw' as const, hint: '精准重绘' },
  { id: 'no-lamp', label: '不要这个吊灯', op: 'precise_redraw' as const, hint: '精准重绘' },
  { id: 'warm', label: '光线再暖一点', op: 'lighting_redraw' as const, hint: '光影重绘' },
  { id: 'sofa', label: '沙发换成布艺', op: 'precise_redraw' as const, hint: '精准重绘' },
  { id: 'texture', label: '质感再细腻', op: 'texture_enhance' as const, hint: '质感增强' },
]

export function detectReviseOp(text: string): PipelineOp | null {
  if (/光|暖|冷|亮|暗|阴影|氛围/.test(text)) return 'lighting_redraw'
  if (/质感|清晰|细节|放大/.test(text)) return 'texture_enhance'
  if (/沙发|地面|墙|柜|窗帘|桌|灯|换成|改成|去掉|增加/.test(text))
    return 'precise_redraw'
  if (/生成|出图|放到|迁移|效果图|渲染/.test(text)) return 'depth_render'
  return null
}

export function opLabel(op: PipelineOp): string {
  switch (op) {
    case 'depth_render':
      return '深度出图'
    case 'lighting_redraw':
      return '光影重绘'
    case 'precise_redraw':
      return '精准重绘'
    case 'texture_enhance':
      return '质感增强'
  }
}
