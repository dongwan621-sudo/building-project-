export type MaterialCategory =
  | 'floor'
  | 'wall'
  | 'sofa'
  | 'table'
  | 'lighting'
  | 'cabinet'
  | 'curtain'
  | 'tile'
  | 'fixture'

export interface MerchantCase {
  id: string
  title: string
  year: string
  city: string
  summary: string
  coverColor: string
  tags: string[]
}

export interface Merchant {
  id: string
  name: string
  tagline: string
  city: string
  rating: number
  years: number
  intro: string
  /** 商家背景 / 资质简述 */
  background: string
  specialties: string[]
  contact: string
  quoteNote: string
  /** 过往产品与施工项目案例 */
  cases: MerchantCase[]
}

export interface MaterialSku {
  id: string
  name: string
  category: MaterialCategory
  unit: string
  /** 基准单价（元） */
  unitPrice: number
  styleKeys: Array<'wabi' | 'nordic' | 'modern' | 'mid' | 'wood' | 'stone'>
  roomTypes: string[]
  merchantId: string
  spec: string
  coverColor: string
}

export const MERCHANTS: Merchant[] = [
  {
    id: 'm-muye',
    name: '木野家居',
    tagline: '原木定制 · 侘寂软装',
    city: '上海',
    rating: 4.8,
    years: 9,
    intro:
      '专注原木与亚麻质感软装，提供客厅沙发、茶几、地板配套选样。可按效果图色温做现场勘测与小样比对。',
    background:
      '2015 年创立于上海，团队含软装设计与现场安装班组；服务过 320+ 套住宅全案软装，擅长侘寂与原木系客厅落地。',
    specialties: ['原木地板', '布艺沙发', '侘寂陈设'],
    contact: '400-812-6601',
    quoteNote: '含基础配送；偏远区域运费另计',
    cases: [
      {
        id: 'case-muye-1',
        title: '静安 · 98㎡ 侘寂客厅改造',
        year: '2025',
        city: '上海',
        summary: '亚麻沙发 + 哑光橡木地板整装，施工 18 天，含现场色温校对。',
        coverColor: '#C4A574',
        tags: ['客厅', '沙发', '地板'],
      },
      {
        id: 'case-muye-2',
        title: '余杭别墅 · 原木会客区',
        year: '2024',
        city: '杭州',
        summary: '定制低矮沙发组合与茶几配套，按业主概念图 1:1 选样交付。',
        coverColor: '#E8DFD0',
        tags: ['别墅', '软装', '选样'],
      },
    ],
  },
  {
    id: 'm-beiyi',
    name: '北意照明',
    tagline: '氛围灯具 · 色温方案',
    city: '杭州',
    rating: 4.7,
    years: 6,
    intro:
      '面向家装空间做落地灯、吊灯与灯带方案，可按「光影重绘」结果匹配 2700K–4000K 色温组合。',
    background:
      '照明设计工作室出身，持有电气安装合作资质；累计落地 180+ 套氛围照明方案。',
    specialties: ['落地灯', '吊灯', '灯带'],
    contact: '400-620-3318',
    quoteNote: '报价含基础安装指导',
    cases: [
      {
        id: 'case-beiyi-1',
        title: '滨江公寓 · 客厅暖光系统',
        year: '2025',
        city: '杭州',
        summary: '落地灯 + 灯带分层，按效果图 2700K 主光完成施工。',
        coverColor: '#F5E6D3',
        tags: ['照明', '施工'],
      },
    ],
  },
  {
    id: 'm-shijing',
    name: '石境建材',
    tagline: '岩板瓷砖 · 卫浴台面',
    city: '佛山',
    rating: 4.6,
    years: 12,
    intro:
      '岩板、微水泥质感涂料与厨卫瓷砖一站式供应，支持按户型开料清单出报价。',
    background:
      '佛山产地直供，自有仓配与贴砖施工队；服务精装与局部改造项目 500+。',
    specialties: ['岩板', '瓷砖', '微水泥'],
    contact: '400-900-2177',
    quoteNote: '大货可议；小样免费邮寄',
    cases: [
      {
        id: 'case-shijing-1',
        title: '顺德样板间 · 微水泥墙地一体',
        year: '2024',
        city: '佛山',
        summary: '墙地同色微水泥施工 12 天，含基层处理与收口。',
        coverColor: '#D8D2C4',
        tags: ['微水泥', '施工'],
      },
    ],
  },
  {
    id: 'm-ruanyi',
    name: '软意家纺',
    tagline: '窗帘床品 · 织物配色',
    city: '南通',
    rating: 4.5,
    years: 8,
    intro:
      '根据效果图主色提取织物色卡，提供窗帘、床品、地毯与抱枕套装，支持到店打小样。',
    background:
      '南通家纺产业带源头工坊，设计配色团队驻店；可上门量尺与挂帘安装。',
    specialties: ['窗帘', '地毯', '床品'],
    contact: '400-711-5088',
    quoteNote: '含基础加工；异形窗帘另计',
    cases: [
      {
        id: 'case-ruanyi-1',
        title: '苏州平层 · 客厅窗帘地毯配套',
        year: '2025',
        city: '苏州',
        summary: '按效果图配色完成双层窗帘与羊毛地毯安装。',
        coverColor: '#F2F0EB',
        tags: ['地毯', '窗帘', '安装'],
      },
      {
        id: 'case-ruanyi-2',
        title: '南京主卧 · 织物全案',
        year: '2024',
        city: '南京',
        summary: '床品四件套 + 遮光帘一体化交付，施工 3 天。',
        coverColor: '#EDE8DF',
        tags: ['床品', '窗帘'],
      },
    ],
  },
  {
    id: 'm-chuju',
    name: '厨居造物',
    tagline: '橱柜定制 · 岛台五金',
    city: '广州',
    rating: 4.7,
    years: 11,
    intro:
      '按厨房三维尺寸出柜体方案，橡木门板与石英石台面可配套商家协同供货。',
    background:
      '全屋定制工厂 + 安装班组，覆盖珠三角与长三角上门量尺安装。',
    specialties: ['橱柜', '台面', '五金'],
    contact: '400-566-1090',
    quoteNote: '量尺免费；报价有效期 15 天',
    cases: [
      {
        id: 'case-chuju-1',
        title: '番禺复式 · 橡木厨柜岛台',
        year: '2025',
        city: '广州',
        summary: 'L 型柜体 + 岛台石英石一次安装到位，工期 10 天。',
        coverColor: '#D4C4A8',
        tags: ['橱柜', '施工'],
      },
    ],
  },
]

export const MATERIAL_SKUS: MaterialSku[] = [
  {
    id: 'sku-floor-oak',
    name: '哑光橡木多层实木地板',
    category: 'floor',
    unit: '㎡',
    unitPrice: 286,
    styleKeys: ['wabi', 'wood', 'nordic'],
    roomTypes: ['living', 'bedroom', 'dining', 'hallway'],
    merchantId: 'm-muye',
    spec: '15mm / 宽 145mm',
    coverColor: '#C4A574',
  },
  {
    id: 'sku-floor-walnut',
    name: '胡桃木色强化地板',
    category: 'floor',
    unit: '㎡',
    unitPrice: 198,
    styleKeys: ['mid', 'modern'],
    roomTypes: ['living', 'bedroom', 'dining'],
    merchantId: 'm-muye',
    spec: '12mm / 耐磨等级 AC4',
    coverColor: '#5C4033',
  },
  {
    id: 'sku-wall-plaster',
    name: '暖灰微水泥墙面涂料',
    category: 'wall',
    unit: '㎡',
    unitPrice: 95,
    styleKeys: ['wabi', 'modern', 'stone'],
    roomTypes: ['living', 'bedroom', 'dining', 'hallway'],
    merchantId: 'm-shijing',
    spec: '双组分 / 可擦洗',
    coverColor: '#D8D2C4',
  },
  {
    id: 'sku-sofa-linen',
    name: '低矮亚麻布艺沙发组合',
    category: 'sofa',
    unit: '套',
    unitPrice: 6800,
    styleKeys: ['wabi', 'nordic'],
    roomTypes: ['living'],
    merchantId: 'm-muye',
    spec: '三人位 + 脚凳',
    coverColor: '#E8DFD0',
  },
  {
    id: 'sku-table-walnut',
    name: '胡桃木茶几',
    category: 'table',
    unit: '件',
    unitPrice: 1680,
    styleKeys: ['wabi', 'mid', 'wood'],
    roomTypes: ['living'],
    merchantId: 'm-muye',
    spec: '1200×600×380mm',
    coverColor: '#8B7355',
  },
  {
    id: 'sku-dining-set',
    name: '暖光实木餐桌椅套装',
    category: 'table',
    unit: '套',
    unitPrice: 5200,
    styleKeys: ['mid', 'wabi', 'wood'],
    roomTypes: ['dining'],
    merchantId: 'm-muye',
    spec: '一桌四椅',
    coverColor: '#A67C52',
  },
  {
    id: 'sku-lamp-floor',
    name: '亚麻罩落地灯',
    category: 'lighting',
    unit: '件',
    unitPrice: 890,
    styleKeys: ['wabi', 'nordic', 'mid'],
    roomTypes: ['living', 'bedroom'],
    merchantId: 'm-beiyi',
    spec: '2700K / 三档调光',
    coverColor: '#F5E6D3',
  },
  {
    id: 'sku-lamp-pendant',
    name: '黄铜暖光吊灯',
    category: 'lighting',
    unit: '件',
    unitPrice: 1280,
    styleKeys: ['mid', 'modern'],
    roomTypes: ['dining', 'kitchen'],
    merchantId: 'm-beiyi',
    spec: '3000K / Φ420mm',
    coverColor: '#C4A574',
  },
  {
    id: 'sku-rug-wool',
    name: '浅灰羊毛短绒地毯',
    category: 'curtain',
    unit: '件',
    unitPrice: 1280,
    styleKeys: ['nordic', 'wabi', 'modern'],
    roomTypes: ['living', 'bedroom'],
    merchantId: 'm-ruanyi',
    spec: '2000×3000mm / 短绒',
    coverColor: '#E5E1DA',
  },
  {
    id: 'sku-curtain-sheer',
    name: '透光亚麻窗帘',
    category: 'curtain',
    unit: '米',
    unitPrice: 168,
    styleKeys: ['nordic', 'wabi'],
    roomTypes: ['living', 'bedroom', 'dining'],
    merchantId: 'm-ruanyi',
    spec: '双层（窗纱+遮光）',
    coverColor: '#F2F0EB',
  },
  {
    id: 'sku-bed-linen',
    name: '水洗棉床品四件套',
    category: 'curtain',
    unit: '套',
    unitPrice: 680,
    styleKeys: ['modern', 'nordic', 'wabi'],
    roomTypes: ['bedroom'],
    merchantId: 'm-ruanyi',
    spec: '1.8m 床适用',
    coverColor: '#EDE8DF',
  },
  {
    id: 'sku-cabinet-oak',
    name: '橡木橱柜门板定制',
    category: 'cabinet',
    unit: '延米',
    unitPrice: 1860,
    styleKeys: ['wood', 'wabi', 'nordic'],
    roomTypes: ['kitchen'],
    merchantId: 'm-chuju',
    spec: '含五金 / 不含电器',
    coverColor: '#D4C4A8',
  },
  {
    id: 'sku-counter-quartz',
    name: '石英石台面',
    category: 'cabinet',
    unit: '延米',
    unitPrice: 980,
    styleKeys: ['wood', 'modern', 'stone'],
    roomTypes: ['kitchen'],
    merchantId: 'm-chuju',
    spec: '20mm / 含开孔',
    coverColor: '#E8E4DC',
  },
  {
    id: 'sku-tile-bath',
    name: '防滑暖灰地砖',
    category: 'tile',
    unit: '㎡',
    unitPrice: 148,
    styleKeys: ['stone', 'modern', 'wabi'],
    roomTypes: ['bathroom', 'balcony', 'kitchen'],
    merchantId: 'm-shijing',
    spec: '600×600mm',
    coverColor: '#B8C4C0',
  },
  {
    id: 'sku-vanity',
    name: '岩板浴室柜组合',
    category: 'fixture',
    unit: '套',
    unitPrice: 3600,
    styleKeys: ['stone', 'modern'],
    roomTypes: ['bathroom'],
    merchantId: 'm-shijing',
    spec: '含镜柜 / 800mm',
    coverColor: '#A8B8BC',
  },
]

export function getMerchant(id: string): Merchant | undefined {
  return MERCHANTS.find((m) => m.id === id)
}

export function getSku(id: string): MaterialSku | undefined {
  return MATERIAL_SKUS.find((s) => s.id === id)
}

export const CATEGORY_LABEL: Record<MaterialCategory, string> = {
  floor: '地面',
  wall: '墙面',
  sofa: '沙发',
  table: '桌几',
  lighting: '灯具',
  cabinet: '柜体',
  curtain: '织物',
  tile: '瓷砖',
  fixture: '洁具',
}
