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

/** 对齐产品稿的快捷修改文案 */
export const REVISE_CHIPS = [
  { id: 'bright', label: '更换亮色系', op: 'lighting_redraw' as const, hint: '光影重绘' },
  { id: 'plants', label: '添加更多绿植', op: 'precise_redraw' as const, hint: '精准重绘' },
  { id: 'tile', label: '木质地板改为瓷砖', op: 'precise_redraw' as const, hint: '精准重绘' },
  { id: 'wabi', label: '整体风格改为侘寂', op: 'depth_render' as const, hint: '风格迁移' },
  { id: 'cabinet-light', label: '给左侧柜子增加灯带', op: 'precise_redraw' as const, hint: '精准重绘' },
  { id: 'marble', label: '改为更高级感的大理石材质', op: 'texture_enhance' as const, hint: '质感增强' },
]

export const CHAT_QUICK_CHIPS = [
  { id: 'marble-to-wood', label: '把大理石地板换成木地板', op: 'precise_redraw' as const },
  { id: 'rug-grey', label: '地毯改为浅灰', op: 'precise_redraw' as const },
  { id: 'brighter', label: '光线再亮一点', op: 'lighting_redraw' as const },
  { id: 'plants-chat', label: '角落加绿植', op: 'precise_redraw' as const },
]

export function detectReviseOp(text: string): PipelineOp | null {
  if (/光|暖|冷|亮|暗|阴影|氛围|亮色/.test(text)) return 'lighting_redraw'
  if (/质感|清晰|细节|放大|大理石|材质/.test(text)) return 'texture_enhance'
  if (/沙发|地面|墙|柜|窗帘|桌|灯|地板|瓷砖|绿植|地毯|换成|改成|去掉|增加|添加/.test(text))
    return 'precise_redraw'
  if (/生成|出图|放到|迁移|效果图|渲染|风格|侘寂|法式|奶油/.test(text))
    return 'depth_render'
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

/** 风格卡短标题（对齐产品稿） */
export function shortStyleTitle(label: string): string {
  if (/法式|法式风/.test(label)) return '法式风'
  if (/奶油|大厅|奶油风/.test(label)) return '奶油·大厅'
  if (/侘寂|原木|wabi/i.test(label)) return '侘寂原木'
  if (/北欧|nordic/i.test(label)) return '北欧清透'
  if (/轻奢|现代/.test(label)) return '现代轻奢'
  if (/中古|暖光/.test(label)) return '暖光中古'
  if (/石材/.test(label)) return '石材暖木'
  const part = label.split('·').pop()?.trim()
  return part || label
}
