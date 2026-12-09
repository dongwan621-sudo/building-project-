import {
  CATEGORY_LABEL,
  MATERIAL_SKUS,
  getMerchant,
  type MaterialSku,
} from '../data/merchants'
import type { FloorPlan, RenderResult } from '../types'

export interface BomLine {
  id: string
  sku: MaterialSku
  qty: number
  amount: number
  note: string
}

export interface MaterialList {
  id: string
  renderId: string
  roomName: string
  styleLabel: string
  createdAt: number
  lines: BomLine[]
  totalAmount: number
}

function detectStyleKeys(render: RenderResult): MaterialSku['styleKeys'][number][] {
  const blob = `${render.prompt} ${render.preview.styleLabel ?? ''} ${render.preview.mood}`.toLowerCase()
  const keys: MaterialSku['styleKeys'][number][] = []
  if (/侘寂|原木|自然|wabi|wood/.test(blob)) keys.push('wabi', 'wood')
  if (/北欧|清透|浅色|nordic/.test(blob)) keys.push('nordic')
  if (/轻奢|现代|暗|luxury|modern/.test(blob)) keys.push('modern')
  if (/中古|胡桃|暖光|mid/.test(blob)) keys.push('mid')
  if (/石材|岩板|微水泥|stone/.test(blob)) keys.push('stone')
  return keys.length ? keys : ['wabi', 'wood']
}

function roomTypeFromRender(render: RenderResult, plan: FloorPlan | null): string {
  const room = plan?.rooms.find((r) => r.id === render.roomId)
  if (room) return room.type
  if (/厨/.test(render.roomName)) return 'kitchen'
  if (/卧/.test(render.roomName)) return 'bedroom'
  if (/卫|浴/.test(render.roomName)) return 'bathroom'
  if (/餐/.test(render.roomName)) return 'dining'
  if (/阳台/.test(render.roomName)) return 'balcony'
  return 'living'
}

function qtyForSku(
  sku: MaterialSku,
  roomArea: number,
  ceilingHeight: number,
): { qty: number; note: string } {
  switch (sku.category) {
    case 'floor':
    case 'tile':
      return {
        qty: Math.max(1, Math.ceil(roomArea * 1.05 * 10) / 10),
        note: `按房间面积 ${roomArea.toFixed(1)}㎡ +5% 损耗`,
      }
    case 'wall':
      return {
        qty: Math.max(1, Math.ceil(roomArea * 2.4 * 10) / 10),
        note: `按墙面估算（层高 ${ceilingHeight}m）`,
      }
    case 'curtain':
      if (sku.id === 'sku-bed-linen') {
        return { qty: 1, note: '主卧一套' }
      }
      return {
        qty: Math.max(4, Math.ceil(Math.sqrt(roomArea) * 1.6)),
        note: '按窗宽估算延米',
      }
    case 'cabinet':
      return {
        qty: Math.max(2, Math.round(Math.sqrt(roomArea) * 1.2 * 10) / 10),
        note: '按橱柜延米估算',
      }
    default:
      return { qty: 1, note: '按效果图标配 1 套/件' }
  }
}

export function buildMaterialList(
  render: RenderResult,
  plan: FloorPlan | null,
): MaterialList {
  const styleKeys = detectStyleKeys(render)
  const roomType = roomTypeFromRender(render, plan)
  const room = plan?.rooms.find((r) => r.id === render.roomId)
  const area = room?.areaSqm ?? 20
  const height = plan?.ceilingHeightM ?? 2.8

  const candidates = MATERIAL_SKUS.filter(
    (sku) =>
      sku.roomTypes.includes(roomType) &&
      sku.styleKeys.some((k) => styleKeys.includes(k)),
  )

  // 每个品类取最匹配的一件，避免清单过长
  const byCat = new Map<string, MaterialSku>()
  for (const sku of candidates) {
    if (!byCat.has(sku.category)) byCat.set(sku.category, sku)
  }
  // 保证至少有地面/灯具等基础项
  if (byCat.size < 3) {
    for (const sku of MATERIAL_SKUS) {
      if (sku.roomTypes.includes(roomType) && !byCat.has(sku.category)) {
        byCat.set(sku.category, sku)
      }
      if (byCat.size >= 5) break
    }
  }

  const lines: BomLine[] = [...byCat.values()].map((sku) => {
    const { qty, note } = qtyForSku(sku, area, height)
    return {
      id: `bom-${sku.id}`,
      sku,
      qty,
      amount: Math.round(qty * sku.unitPrice),
      note,
    }
  })

  const totalAmount = lines.reduce((s, l) => s + l.amount, 0)

  return {
    id: `ml-${render.id}`,
    renderId: render.id,
    roomName: render.roomName,
    styleLabel: render.preview.styleLabel ?? '当前效果',
    createdAt: Date.now(),
    lines,
    totalAmount,
  }
}

export function formatMoney(n: number, locale = 'zh') {
  const tag =
    locale === 'zh'
      ? 'zh-CN'
      : locale === 'ja'
        ? 'ja-JP'
        : locale === 'ko'
          ? 'ko-KR'
          : locale === 'es'
            ? 'es-ES'
            : locale === 'fr'
              ? 'fr-FR'
              : locale === 'de'
                ? 'de-DE'
                : locale === 'pt'
                  ? 'pt-BR'
                  : 'en-US'
  // Demo catalog is priced in CNY; keep ¥ while localizing digits.
  return `¥${n.toLocaleString(tag)}`
}

export function merchantQuoteSummary(merchantId: string, list: MaterialList) {
  const lines = list.lines.filter((l) => l.sku.merchantId === merchantId)
  const amount = lines.reduce((s, l) => s + l.amount, 0)
  const merchant = getMerchant(merchantId)
  return {
    merchant,
    lines,
    amount,
    categories: [...new Set(lines.map((l) => CATEGORY_LABEL[l.sku.category]))],
  }
}
