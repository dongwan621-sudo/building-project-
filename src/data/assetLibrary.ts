import { EXAMPLE_RENDERS } from './exampleRenders'

export interface LibraryAsset {
  id: string
  title: string
  src: string
  roomType: string
  roomLabel: string
  style: string
  tags: string[]
  /** 客户效果图 / 素材库分类 */
  source: '客户效果图' | '风格素材' | '案例精选'
  client?: string
}

/** 可搜索的素材库（客户效果图 + 风格素材） */
export const ASSET_LIBRARY: LibraryAsset[] = [
  {
    id: 'lib-c-living-wabi',
    title: '徐汇两居 · 侘寂客厅成图',
    src: EXAMPLE_RENDERS.livingWabi.src,
    roomType: 'living',
    roomLabel: '客厅',
    style: '侘寂原木',
    tags: ['客户效果图', '客厅', '侘寂', '原木', '自然光', '沙发'],
    source: '客户效果图',
    client: '徐汇 · 王女士',
  },
  {
    id: 'lib-c-living-nordic',
    title: '浦东三居 · 北欧清透客厅',
    src: EXAMPLE_RENDERS.livingNordic.src,
    roomType: 'living',
    roomLabel: '客厅',
    style: '北欧清透',
    tags: ['客户效果图', '客厅', '北欧', '浅色', '织物', '通透'],
    source: '客户效果图',
    client: '浦东 · 李先生',
  },
  {
    id: 'lib-c-bedroom',
    title: '静安主卧 · 现代轻奢',
    src: EXAMPLE_RENDERS.bedroomModern.src,
    roomType: 'bedroom',
    roomLabel: '卧室',
    style: '现代轻奢',
    tags: ['客户效果图', '卧室', '主卧', '轻奢', '暖光', '床品'],
    source: '客户效果图',
    client: '静安 · 陈女士',
  },
  {
    id: 'lib-c-kitchen',
    title: '长宁厨房 · 原木石材',
    src: EXAMPLE_RENDERS.kitchenWood.src,
    roomType: 'kitchen',
    roomLabel: '厨房',
    style: '原木石材',
    tags: ['客户效果图', '厨房', '原木', '橱柜', '岛台'],
    source: '客户效果图',
    client: '长宁 · 赵先生',
  },
  {
    id: 'lib-c-dining',
    title: '虹口餐厅 · 暖光中古',
    src: EXAMPLE_RENDERS.diningWarm.src,
    roomType: 'dining',
    roomLabel: '餐厅',
    style: '暖光中古',
    tags: ['客户效果图', '餐厅', '中古', '胡桃木', '吊灯'],
    source: '客户效果图',
    client: '虹口 · 周女士',
  },
  {
    id: 'lib-c-bath',
    title: '徐汇卫浴 · 石材暖木',
    src: EXAMPLE_RENDERS.bathStone.src,
    roomType: 'bathroom',
    roomLabel: '卫生间',
    style: '石材暖木',
    tags: ['客户效果图', '卫生间', '石材', '浴室柜'],
    source: '客户效果图',
    client: '徐汇 · 王女士',
  },
  {
    id: 'lib-s-wabi',
    title: '风格素材 · 侘寂原木氛围',
    src: EXAMPLE_RENDERS.livingWabi.src,
    roomType: 'living',
    roomLabel: '客厅',
    style: '侘寂原木',
    tags: ['风格素材', '侘寂', '原木', '留白'],
    source: '风格素材',
  },
  {
    id: 'lib-s-nordic',
    title: '风格素材 · 北欧清透',
    src: EXAMPLE_RENDERS.livingNordic.src,
    roomType: 'living',
    roomLabel: '客厅',
    style: '北欧清透',
    tags: ['风格素材', '北欧', '浅色', '简洁'],
    source: '风格素材',
  },
  {
    id: 'lib-case-dining',
    title: '案例精选 · 暖光餐厅组合',
    src: EXAMPLE_RENDERS.diningWarm.src,
    roomType: 'dining',
    roomLabel: '餐厅',
    style: '暖光中古',
    tags: ['案例精选', '餐厅', '暖光', '中古'],
    source: '案例精选',
  },
  {
    id: 'lib-case-kitchen',
    title: '案例精选 · 开放厨房原木',
    src: EXAMPLE_RENDERS.kitchenWood.src,
    roomType: 'kitchen',
    roomLabel: '厨房',
    style: '原木石材',
    tags: ['案例精选', '厨房', '原木', '石材'],
    source: '案例精选',
  },
]

export const LIBRARY_FILTERS = ['全部', '客户效果图', '风格素材', '案例精选'] as const

export function searchAssets(query: string, filter: string, roomType?: string): LibraryAsset[] {
  const q = query.trim().toLowerCase()
  return ASSET_LIBRARY.filter((a) => {
    if (filter !== '全部' && a.source !== filter) return false
    if (roomType && roomType !== 'other' && a.roomType !== roomType) {
      // 仍允许跨房间风格迁移，但默认优先同空间；搜索时不强制
      if (!q) return a.roomType === roomType || a.source === '风格素材'
    }
    if (!q) return true
    const hay = `${a.title} ${a.style} ${a.roomLabel} ${a.client ?? ''} ${a.tags.join(' ')}`.toLowerCase()
    return hay.includes(q) || a.tags.some((t) => t.toLowerCase().includes(q))
  })
}
