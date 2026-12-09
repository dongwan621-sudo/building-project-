export const SPACE_TYPES = [
  { id: 'living', label: '客厅' },
  { id: 'kitchen', label: '厨房' },
  { id: 'bedroom', label: '卧室' },
  { id: 'study', label: '书房' },
  { id: 'dining', label: '餐厅' },
  { id: 'kids', label: '儿童房' },
  { id: 'bathroom', label: '卫生间' },
  { id: 'entry', label: '玄关' },
  { id: 'balcony', label: '阳台' },
  { id: 'other', label: '其他' },
] as const

export const FURNITURE_BY_SPACE: Record<string, string[]> = {
  living: ['沙发', '茶几', '电视柜', '休闲椅', '落地灯', '绿植架', '其他'],
  kitchen: ['橱柜', '岛台', '餐桌椅', '其他'],
  bedroom: ['床具', '床头柜', '衣柜', '梳妆台', '其他'],
  study: ['书桌', '书柜', '办公椅', '其他'],
  dining: ['餐桌', '餐椅', '餐边柜', '吊灯', '其他'],
  kids: ['儿童床', '书桌', '收纳柜', '其他'],
  bathroom: ['浴室柜', '淋浴', '马桶', '镜柜', '其他'],
  entry: ['鞋柜', '换鞋凳', '衣帽钩', '其他'],
  balcony: ['休闲椅', '小茶几', '绿植架', '其他'],
  other: ['沙发', '桌椅', '灯具', '其他'],
}

export const SCAN_ROOMS = [
  '客厅',
  '餐厅',
  '厨房',
  '主卧',
  '次卧',
  '卫生间',
  '阳台',
  '过道',
]
