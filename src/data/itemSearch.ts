import { EXAMPLE_RENDERS } from './exampleRenders'

export type ReplaceItemId = 'sofa' | 'rug'

export interface ReplaceItemOption {
  id: ReplaceItemId
  label: string
  from: string
  to: string
  /** materials focus query */
  focusCategory: 'sofa' | 'curtain'
  searchPlaceholder: string
}

export interface WebItemResult {
  id: string
  name: string
  source: string
  src: string
  priceHint: string
  itemId: ReplaceItemId
}

/** 点选要替换的品类：沙发 / 地毯 */
export const REPLACE_ITEM_OPTIONS: ReplaceItemOption[] = [
  {
    id: 'sofa',
    label: '沙发',
    from: '当前沙发',
    to: '喜欢的沙发',
    focusCategory: 'sofa',
    searchPlaceholder: '搜索沙发款式、面料、风格…',
  },
  {
    id: 'rug',
    label: '地毯',
    from: '当前地毯',
    to: '喜欢的地毯',
    focusCategory: 'curtain',
    searchPlaceholder: '搜索地毯材质、花色、尺寸…',
  },
]

/** 上网查找 · 演示结果 */
export const WEB_ITEM_RESULTS: WebItemResult[] = [
  {
    id: 'web-sofa-linen',
    itemId: 'sofa',
    name: '亚麻低矮三人沙发',
    source: '网上 · 木野精选',
    src: EXAMPLE_RENDERS.livingWabi.src,
    priceHint: '约 ¥6,800',
  },
  {
    id: 'web-sofa-nordic',
    itemId: 'sofa',
    name: '北欧浅灰布艺沙发',
    source: '网上 · 灵感收藏',
    src: EXAMPLE_RENDERS.livingNordic.src,
    priceHint: '约 ¥5,200',
  },
  {
    id: 'web-sofa-warm',
    itemId: 'sofa',
    name: '暖光中古双人沙发',
    source: '网上 · 社区晒图',
    src: EXAMPLE_RENDERS.diningWarm.src,
    priceHint: '约 ¥4,680',
  },
  {
    id: 'web-rug-sheer',
    itemId: 'rug',
    name: '浅灰羊毛短绒地毯',
    source: '网上 · 软意家纺',
    src: EXAMPLE_RENDERS.livingNordic.src,
    priceHint: '约 ¥1,280',
  },
  {
    id: 'web-rug-wabi',
    itemId: 'rug',
    name: '原木色编织地毯',
    source: '网上 · 侘寂合集',
    src: EXAMPLE_RENDERS.livingWabi.src,
    priceHint: '约 ¥980',
  },
  {
    id: 'web-rug-bedroom',
    itemId: 'rug',
    name: '奶油纹理地毯',
    source: '网上 · 灵感收藏',
    src: EXAMPLE_RENDERS.bedroomModern.src,
    priceHint: '约 ¥1,560',
  },
]

export function getReplaceOption(id: ReplaceItemId): ReplaceItemOption {
  return REPLACE_ITEM_OPTIONS.find((o) => o.id === id) ?? REPLACE_ITEM_OPTIONS[0]
}

export function searchWebItems(itemId: ReplaceItemId, query: string): WebItemResult[] {
  const q = query.trim().toLowerCase()
  return WEB_ITEM_RESULTS.filter((r) => {
    if (r.itemId !== itemId) return false
    if (!q) return true
    return (
      r.name.toLowerCase().includes(q) ||
      r.source.toLowerCase().includes(q) ||
      r.priceHint.toLowerCase().includes(q)
    )
  })
}
