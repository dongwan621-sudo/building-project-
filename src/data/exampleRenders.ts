/** 示例空间效果图（演示用实景效果） */
export const EXAMPLE_RENDERS = {
  livingWabi: {
    src: '/renders/render-living-wabi.jpg',
    label: '客厅 · 侘寂原木',
    roomType: 'living',
    styleKey: 'wabi',
  },
  livingNordic: {
    src: '/renders/render-living-nordic.jpg',
    label: '客厅 · 北欧清透',
    roomType: 'living',
    styleKey: 'nordic',
  },
  bedroomModern: {
    src: '/renders/render-bedroom-modern.jpg',
    label: '主卧 · 现代轻奢',
    roomType: 'bedroom',
    styleKey: 'modern',
  },
  kitchenWood: {
    src: '/renders/render-kitchen-wood.jpg',
    label: '厨房 · 原木石材',
    roomType: 'kitchen',
    styleKey: 'wabi',
  },
  diningWarm: {
    src: '/renders/render-dining-warm.jpg',
    label: '餐厅 · 暖光中古',
    roomType: 'dining',
    styleKey: 'mid',
  },
  bathStone: {
    src: '/renders/render-bath-stone.jpg',
    label: '卫生间 · 石材暖木',
    roomType: 'bathroom',
    styleKey: 'modern',
  },
} as const

export type ExampleRenderKey = keyof typeof EXAMPLE_RENDERS

export function pickExampleRender(params: {
  roomType: string
  prompt: string
  styleTags: string[]
}): (typeof EXAMPLE_RENDERS)[ExampleRenderKey] {
  const blob = `${params.prompt} ${params.styleTags.join(' ')}`.toLowerCase()
  const isNordic = /北欧|清透|浅色|nordic|light/.test(blob)
  const isModern = /轻奢|暗|现代|luxury|黑|石材/.test(blob)
  const isMid = /中古|胡桃|暖光|mid/.test(blob)
  const isWabi = /侘寂|原木|自然|wabi|wood/.test(blob)

  switch (params.roomType) {
    case 'bedroom':
      return EXAMPLE_RENDERS.bedroomModern
    case 'kitchen':
      return EXAMPLE_RENDERS.kitchenWood
    case 'dining':
      return EXAMPLE_RENDERS.diningWarm
    case 'bathroom':
      return EXAMPLE_RENDERS.bathStone
    case 'living':
    case 'hallway':
    case 'balcony':
    default:
      if (isNordic) return EXAMPLE_RENDERS.livingNordic
      if (isModern) return EXAMPLE_RENDERS.livingNordic
      if (isMid) return EXAMPLE_RENDERS.diningWarm
      if (isWabi) return EXAMPLE_RENDERS.livingWabi
      return EXAMPLE_RENDERS.livingWabi
  }
}
