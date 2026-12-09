import type { Locale } from './types'

export type MessageKey =
  | 'brand'
  | 'lang.title'
  | 'lang.subtitle'
  | 'lang.continue'
  | 'lang.change'
  | 'nav.home'
  | 'nav.scan'
  | 'nav.floorplan'
  | 'nav.space'
  | 'nav.studio'
  | 'nav.gallery'
  | 'part1.label'
  | 'part2.label'
  | 'part3.label'
  | 'step.scan'
  | 'step.floorplan'
  | 'step.space'
  | 'step.studio'
  | 'step.renders'
  | 'home.headline'
  | 'home.lead'
  | 'home.ctaScan'
  | 'home.ctaStudio'
  | 'home.ctaPart2'
  | 'home.ctaAi'
  | 'ai.lead'
  | 'home.flowTitle'
  | 'home.flowChip'
  | 'home.flow1'
  | 'home.flow1d'
  | 'home.flow2'
  | 'home.flow2d'
  | 'home.flow3'
  | 'home.flow3d'
  | 'home.flow4'
  | 'home.flow4d'
  | 'home.flow5'
  | 'home.flow5d'
  | 'home.partsNote'
  | 'scan.brand'
  | 'scan.title'
  | 'scan.lead'
  | 'scan.reqTitle'
  | 'scan.accuracy'
  | 'scan.tip1'
  | 'scan.tip2'
  | 'scan.tip3'
  | 'scan.start'
  | 'scan.scanning'
  | 'scan.building'
  | 'scan.done'
  | 'scan.nextCad'
  | 'scan.covered'
  | 'studio.part1Brand'
  | 'studio.part2Brand'
  | 'studio.part1Title'
  | 'studio.part1Sub'
  | 'studio.part1Baseline'
  | 'studio.part1Next'
  | 'studio.quickTitle'
  | 'studio.openDialog'
  | 'studio.quickPlaceholder'
  | 'studio.part2Title'
  | 'studio.part2Sub'
  | 'studio.part2Baseline'
  | 'studio.part2Next'
  | 'studio.finalEffect'
  | 'studio.prevFinal'
  | 'studio.refImage'
  | 'studio.myHome'
  | 'studio.openLibrary'
  | 'studio.openChat'
  | 'studio.quickRevise'
  | 'studio.chatPlaceholder'
  | 'studio.toPart3Download'
  | 'studio.toPart3Materials'
  | 'studio.reconfig'
  | 'studio.collapseForm'
  | 'studio.processing'
  | 'part3.brand'
  | 'part3.title'
  | 'part3.lead'
  | 'part3.continuityPart'
  | 'part3.continuityTitle'
  | 'part3.continuityBaseline'
  | 'part3.back'
  | 'part3.download'
  | 'part3.downloading'
  | 'part3.share'
  | 'part3.materials'
  | 'part3.empty'
  | 'part3.goStudio'
  | 'part3.loadExamples'
  | 'part3.before'
  | 'part3.ref'
  | 'part3.result'
  | 'part3.generating'
  | 'materials.brand'
  | 'materials.title'
  | 'materials.lead'
  | 'materials.continuityPart'
  | 'materials.continuityTitle'
  | 'materials.continuityBaseline'
  | 'materials.back'
  | 'materials.empty'
  | 'materials.goStudio'
  | 'materials.total'
  | 'materials.items'
  | 'materials.merchants'
  | 'materials.related'
  | 'materials.autoNote'
  | 'continuity.prevFinal'
  | 'common.demoQuote'

type Dict = Record<MessageKey, string>

const zh: Dict = {
  brand: '宅境',
  'lang.title': '选择你习惯的语言',
  'lang.subtitle': '安装后首次打开，请先选择界面语言。中文、英文及其他国家语言都可，后续可随时切换。',
  'lang.continue': '确认语言，进入宅境',
  'lang.change': '语言',
  'nav.home': '首页',
  'nav.scan': '扫房',
  'nav.floorplan': '平面',
  'nav.space': '三维',
  'nav.studio': '效果',
  'nav.gallery': '效果图库',
  'part1.label': '第一部分 · 扫房选图出效果',
  'part2.label': '第二部分 · 换单品 / 下载 / 商家',
  'part3.label': '下载效果 · 查商家报价',
  'step.scan': '扫房',
  'step.floorplan': '平面',
  'step.space': '三维',
  'step.studio': '出图改图',
  'step.renders': '下载选料',
  'home.headline': '先扫自家户型，再把喜欢的参考图放进来',
  'home.lead':
    '第一部分：整屋扫描 → CAD 平面 / 三维 → 选喜欢的参考图出效果。第二部分：满意后再换沙发等单品，并可下载、找商家报价。',
  'home.ctaScan': '第一步：开始整屋扫描',
  'home.ctaStudio': '已有结构 · 去选参考图出效果',
  'home.ctaPart2': '第二部分：换单品 / 下载 / 找商家',
  'home.ctaAi': 'AI设计 · 推荐工具',
  'ai.lead': '毛坯设计、旧房改造、风格转换、家具替换，点选即可开始',
  'home.flowTitle': '两部分工作流',
  'home.flowChip': '先出图 · 再微调',
  'home.flow1': '1. 扫描自家户型',
  'home.flow1d': '整屋拍照扫描，覆盖全部房间',
  'home.flow2': '2. 生成平面图与三维图',
  'home.flow2d': '自动出 CAD 平面与可交互三维（精度约 90%）',
  'home.flow3': '3. 选喜欢的参考图 → 出效果',
  'home.flow3d': '毛坯设计：空间类型、家具清单、点选/上传参考图后生成',
  'home.flow4': '4. 第二部分：换个别单品',
  'home.flow4d': '例如上传喜欢的沙发，自动替换到当前效果并重新出图',
  'home.flow5': '5. 下载效果 · 查产品找商家',
  'home.flow5d': '满意后下载；按效果图点选商家，看报价与产品细节',
  'home.partsNote': '必须先完成第一部分出图，再进入第二部分局部修改与选料。',
  'scan.brand': '宅境 · 整屋扫房',
  'scan.title': '对着改造空间整屋拍照扫描',
  'scan.lead': '需覆盖完整户型各房间墙体与地面，才能生成完整 CAD 平面图与三维空间；尺寸精度目标约 90%。',
  'scan.reqTitle': '扫描要求',
  'scan.accuracy': '精度 ≥ 90%',
  'scan.tip1': '沿每个房间缓慢环拍，补拍门洞、转角与落地窗',
  'scan.tip2': '不要只扫局部改造面，需整屋覆盖才能出完整平面',
  'scan.tip3': '系统重建墙体净空后，自动标注毫米级尺寸',
  'scan.start': '开始整屋扫描',
  'scan.scanning': '扫描中…',
  'scan.building': '重建平面与三维…',
  'scan.done': '整屋扫描完成',
  'scan.nextCad': '查看完整 CAD 平面图',
  'scan.covered': '覆盖房间',
  'studio.part1Brand': '宅境 · 第一部分 · 出图',
  'studio.part2Brand': '宅境 · 第二部分 · 换单品',
  'studio.part1Title': '毛坯设计',
  'studio.part1Sub': '锁定整屋 CAD / 三维后，点选空间、家具与喜欢的参考图，一键出效果。',
  'studio.part1Baseline': '上一步：三维空间底座',
  'studio.part1Next': '生成后进入第二部分',
  'studio.quickTitle': '快捷修改',
  'studio.openDialog': '打开对话框',
  'studio.quickPlaceholder': '例如：光线再暖一点 / 沙发换成布艺…',
  'studio.part2Title': '上传喜欢的单品，自动替换并出图',
  'studio.part2Sub': '例如换沙发：上传喜欢的沙发图自动更换；满意后下载，或按效果图找商家看报价。',
  'studio.part2Baseline': '上一步最终效果（替换基线）',
  'studio.part2Next': '下载 / 查商家',
  'studio.finalEffect': '当前最终效果',
  'studio.prevFinal': '上一版最终效果',
  'studio.refImage': '参考图',
  'studio.myHome': '我家',
  'studio.openLibrary': '不喜欢？去素材库换一张喜欢的图',
  'studio.openChat': '打开对话：接着当前效果微调',
  'studio.quickRevise': '快捷修改（基于当前最终效果）',
  'studio.chatPlaceholder': '告诉我哪里不对，我帮你改',
  'studio.toPart3Download': '满意了 · 进入第三部分下载效果',
  'studio.toPart3Materials': '进入第三部分 · 点选用料表',
  'studio.reconfig': '重新配置第一部分需求再出图',
  'studio.collapseForm': '收起第一部分表单',
  'studio.processing': '处理中…',
  'part3.brand': '宅境 · 下载与商家',
  'part3.title': '下载效果，或按图查找商家报价',
  'part3.lead': '满意空间效果后可下载；也可点选相关产品，查看商家介绍、报价与产品细节。',
  'part3.continuityPart': '第三部分 · 收尾',
  'part3.continuityTitle': '当前最终效果',
  'part3.continuityBaseline': '将下载 / 选料的这一版',
  'part3.back': '返回改图（上一步）',
  'part3.download': '点选下载效果图',
  'part3.downloading': '下载中…',
  'part3.share': '分享预览',
  'part3.materials': '点选用料 · 自动生成用料表',
  'part3.empty': '还没有你的效果图',
  'part3.goStudio': '去 AI 工作室生成',
  'part3.loadExamples': '加载实例空间效果图',
  'part3.before': '修改前',
  'part3.ref': '参考图',
  'part3.result': '我家效果',
  'part3.generating': '生成中…',
  'materials.brand': '宅境 · 第三部分 · 选料',
  'materials.title': '独立用料表',
  'materials.lead': '根据三维空间效果与尺寸自动生成；点击材料查看商家报价与介绍。',
  'materials.continuityPart': '第三部分 · 选料',
  'materials.continuityTitle': '用料依据：上一步最终效果',
  'materials.continuityBaseline': '配料基线效果图',
  'materials.back': '返回效果图',
  'materials.empty': '还没有可生成用料表的效果图，请先完成出图。',
  'materials.goStudio': '去工作室',
  'materials.total': '预估合计',
  'materials.items': '项',
  'materials.merchants': '家商家（演示报价）',
  'materials.related': '相关商家',
  'materials.autoNote': '用量按三维空间面积与层高自动核算',
  'continuity.prevFinal': '上一步最终效果',
  'common.demoQuote': '演示报价',
}

const en: Dict = {
  brand: 'ZhaiJing',
  'lang.title': 'Choose your preferred language',
  'lang.subtitle': 'On first launch after install, pick the language you prefer. Chinese, English and more are available — change anytime later.',
  'lang.continue': 'Confirm & enter ZhaiJing',
  'lang.change': 'Language',
  'nav.home': 'Home',
  'nav.scan': 'Scan',
  'nav.floorplan': 'Plan',
  'nav.space': '3D',
  'nav.studio': 'Design',
  'nav.gallery': 'Gallery',
  'part1.label': 'Part 1 · Scan & render',
  'part2.label': 'Part 2 · Restyle & revise',
  'part3.label': 'Part 3 · Download & materials',
  'step.scan': 'Scan',
  'step.floorplan': 'Plan',
  'step.space': '3D',
  'step.studio': 'Design',
  'step.renders': 'Finish',
  'home.headline': 'Scan your layout first, then drop in a look you love',
  'home.lead':
    'Part 1: scan → CAD / 3D → pick a reference and generate. Part 2: swap items like a sofa, then download or find merchants.',
  'home.ctaScan': 'Step 1: Start whole-home scan',
  'home.ctaStudio': 'Structure ready · Pick refs & render',
  'home.ctaPart2': 'Part 2: Swap items / download / merchants',
  'home.ctaAi': 'AI Design · Recommended tools',
  'ai.lead': 'Shell design, renovation, style transfer, furniture swap — tap to start',
  'home.flowTitle': 'Two-part workflow',
  'home.flowChip': 'Generate · then refine',
  'home.flow1': '1. Scan your home',
  'home.flow1d': 'Photograph every room',
  'home.flow2': '2. Build plan & 3D',
  'home.flow2d': 'CAD floor plan and interactive 3D (~90% accuracy)',
  'home.flow3': '3. Pick a reference → render',
  'home.flow3d': 'Shell design: space, furniture, style refs, then generate',
  'home.flow4': '4. Part 2: swap one item',
  'home.flow4d': 'Upload a sofa you like; auto-replace into the current render',
  'home.flow5': '5. Download · find merchants',
  'home.flow5d': 'Download the look; open merchants for quotes and product details',
  'home.partsNote': 'Finish Part 1 renders before Part 2 edits and materials.',
  'scan.brand': 'ZhaiJing · Whole-home scan',
  'scan.title': 'Photograph and scan the whole space',
  'scan.lead': 'Cover walls and floors in every room to build a complete CAD plan and 3D space; target accuracy ~90%.',
  'scan.reqTitle': 'Scan requirements',
  'scan.accuracy': 'Accuracy ≥ 90%',
  'scan.tip1': 'Orbit slowly in each room; capture doors, corners, and windows',
  'scan.tip2': 'Do not scan only one wall — whole-home coverage is required',
  'scan.tip3': 'After rebuild, dimensions are labeled to millimeter precision',
  'scan.start': 'Start whole-home scan',
  'scan.scanning': 'Scanning…',
  'scan.building': 'Building plan & 3D…',
  'scan.done': 'Whole-home scan complete',
  'scan.nextCad': 'View full CAD floor plan',
  'scan.covered': 'Rooms covered',
  'studio.part1Brand': 'ZhaiJing · Part 1 · Generate',
  'studio.part2Brand': 'ZhaiJing · Part 2 · Swap items',
  'studio.part1Title': 'Shell design',
  'studio.part1Sub': 'With whole-home CAD / 3D locked, pick space, furniture, and a style ref to generate.',
  'studio.part1Baseline': 'Previous: 3D space base',
  'studio.part1Next': 'Then go to Part 2',
  'studio.quickTitle': 'Quick edits',
  'studio.openDialog': 'Open dialog',
  'studio.quickPlaceholder': 'e.g. Warmer light / Fabric sofa…',
  'studio.part2Title': 'Upload a liked item and auto-replace',
  'studio.part2Sub': 'e.g. upload a sofa you like; then download or open merchants for quotes.',
  'studio.part2Baseline': 'Previous final (replace baseline)',
  'studio.part2Next': 'Download / merchants',
  'studio.finalEffect': 'Current final render',
  'studio.prevFinal': 'Previous final',
  'studio.refImage': 'Reference',
  'studio.myHome': 'My home',
  'studio.openLibrary': 'Not a fan? Pick another look from the library',
  'studio.openChat': 'Open chat: fine-tune from current final',
  'studio.quickRevise': 'Quick edits (from current final)',
  'studio.chatPlaceholder': 'Tell me what to change',
  'studio.toPart3Download': 'Liked it · Part 3 download',
  'studio.toPart3Materials': 'Part 3 · Open materials list',
  'studio.reconfig': 'Reconfigure Part 1 and regenerate',
  'studio.collapseForm': 'Hide Part 1 form',
  'studio.processing': 'Working…',
  'part3.brand': 'ZhaiJing · Part 3',
  'part3.title': 'Like the final look? Download or pick materials',
  'part3.lead': 'Continues from Part 2’s final render: download it, or auto-build a materials list from the 3D space.',
  'part3.continuityPart': 'Part 3 · Finish',
  'part3.continuityTitle': 'Current final render',
  'part3.continuityBaseline': 'This version for download / materials',
  'part3.back': 'Back to revise (previous step)',
  'part3.download': 'Download render',
  'part3.downloading': 'Downloading…',
  'part3.share': 'Share preview',
  'part3.materials': 'Pick materials · auto BOM',
  'part3.empty': 'No renders yet',
  'part3.goStudio': 'Go to AI studio',
  'part3.loadExamples': 'Load sample room renders',
  'part3.before': 'Before',
  'part3.ref': 'Reference',
  'part3.result': 'My home result',
  'part3.generating': 'Generating…',
  'materials.brand': 'ZhaiJing · Part 3 · Materials',
  'materials.title': 'Independent materials list',
  'materials.lead': 'Auto-built from the 3D space effect and dimensions. Tap a line for merchant quotes.',
  'materials.continuityPart': 'Part 3 · Materials',
  'materials.continuityTitle': 'Based on previous final render',
  'materials.continuityBaseline': 'Materials baseline image',
  'materials.back': 'Back to renders',
  'materials.empty': 'No render available for a materials list yet.',
  'materials.goStudio': 'Go to studio',
  'materials.total': 'Estimated total',
  'materials.items': 'items',
  'materials.merchants': 'merchants (demo quotes)',
  'materials.related': 'Related merchants',
  'materials.autoNote': 'Quantities use 3D room area and ceiling height',
  'continuity.prevFinal': 'Previous final result',
  'common.demoQuote': 'Demo quote',
}

/** Other locales: home/lang/parts/part3 focused; fall back to English for any miss via t(). */
const ja: Dict = {
  ...en,
  brand: '宅境',
  'lang.title': '言語を選択 / Choose language',
  'lang.subtitle': '最初に表示言語を選んでください。ページ上部からいつでも変更できます。',
  'lang.continue': '言語を確定して始める',
  'lang.change': '言語',
  'nav.home': 'ホーム',
  'nav.scan': 'スキャン',
  'nav.floorplan': '平面',
  'nav.space': '3D',
  'nav.studio': 'デザイン',
  'part1.label': '第1部 · スキャン＆生成',
  'part2.label': '第2部 · 差し替え＆修正',
  'part3.label': '第3部 · ダウンロード＆部材',
  'home.headline': '家全体をスキャンし、好きな雰囲気を我が家に',
  'home.lead': '全室を撮影スキャンして CAD / 3D を生成（寸法精度約 90%）。要望と参考画像から空間パースを作成します。',
  'home.ctaScan': '全室スキャンを開始',
  'home.ctaStudio': '構造あり · 要望を設定して生成',
  'home.flowTitle': '全体フロー',
  'home.flowChip': '3パート連携',
  'home.flow5': '5. 第3部：ダウンロード / 部材',
  'home.flow5d': '最終イメージを保存、または 3D から自動部材表',
  'home.partsNote': '次のステップは常に前の最終結果を引き継ぎます。',
  'scan.start': '全室スキャンを開始',
  'scan.title': '改修空間を全室スキャン',
  'part3.brand': '宅境 · 第3部',
  'part3.title': '最終イメージが気に入ったら？ダウンロードか部材選択',
  'part3.lead': '第2部の最終画像を引き継ぎます。ダウンロード、または 3D 寸法から部材表を自動生成。',
  'part3.download': '効果図をダウンロード',
  'part3.materials': '部材を選ぶ · 自動リスト',
  'materials.title': '独立部材リスト',
  'materials.lead': '3D 空間の効果と寸法から自動生成。材料をタップして店舗見積もりを確認。',
  'materials.autoNote': '数量は 3D の面積と天井高から算出',
  'studio.toPart3Download': '満足 · 第3部でダウンロード',
  'studio.toPart3Materials': '第3部 · 部材リストへ',
}

const ko: Dict = {
  ...en,
  brand: '宅境',
  'lang.title': '언어 선택 / Choose language',
  'lang.subtitle': '먼저 화면 언어를 선택하세요. 페이지 상단에서 언제든 변경할 수 있습니다.',
  'lang.continue': '언어 확인 후 시작',
  'lang.change': '언어',
  'nav.home': '홈',
  'nav.scan': '스캔',
  'nav.floorplan': '평면',
  'nav.space': '3D',
  'nav.studio': '디자인',
  'part1.label': '1부 · 스캔 & 생성',
  'part2.label': '2부 · 교체 & 수정',
  'part3.label': '3부 · 다운로드 & 자재',
  'home.headline': '집 전체를 스캔하고, 마음에 드는 스타일을 우리 집에',
  'home.lead': '모든 방을 스캔해 CAD/3D를 만들고(치수 정확도 약 90%), 요구사항과 참고 이미지로 공간 효과를 생성합니다.',
  'home.ctaScan': '전체 집 스캔 시작',
  'home.ctaStudio': '구조 있음 · 설정 후 생성',
  'home.flowTitle': '전체 워크플로',
  'home.flowChip': '3단계 연결',
  'home.flow5': '5. 3부: 다운로드 / 자재',
  'home.flow5d': '최종 효과를 받거나 3D 공간으로 자재표를 자동 생성',
  'scan.start': '전체 집 스캔 시작',
  'part3.brand': '宅境 · 3부',
  'part3.title': '최종 효과가 마음에 드나요? 다운로드 또는 자재 선택',
  'part3.lead': '2부 최종 이미지를 이어받습니다. 다운로드하거나 3D 치수로 자재표를 자동 생성합니다.',
  'part3.download': '효과도 다운로드',
  'part3.materials': '자재 선택 · 자동 목록',
  'materials.title': '독립 자재 목록',
  'materials.lead': '3D 공간 효과와 치수로 자동 생성. 항목을 눌러 업체 견적을 확인하세요.',
  'studio.toPart3Download': '만족 · 3부에서 다운로드',
  'studio.toPart3Materials': '3부 · 자재 목록으로',
}

const es: Dict = {
  ...en,
  'lang.title': 'Elegir idioma / Choose language',
  'lang.subtitle': 'Elige primero el idioma de la interfaz. Puedes cambiarlo arriba en cualquier momento.',
  'lang.continue': 'Confirmar idioma y continuar',
  'lang.change': 'Idioma',
  'nav.home': 'Inicio',
  'nav.scan': 'Escaneo',
  'nav.floorplan': 'Plano',
  'nav.space': '3D',
  'nav.studio': 'Diseño',
  'part1.label': 'Parte 1 · Escanear y generar',
  'part2.label': 'Parte 2 · Cambiar y revisar',
  'part3.label': 'Parte 3 · Descargar y materiales',
  'home.headline': 'Escanea tu casa y coloca un estilo que te guste',
  'home.lead': 'Escanea todas las habitaciones para CAD/3D (~90% de precisión). Elige necesidades, sube referencias y genera renders.',
  'home.ctaScan': 'Iniciar escaneo completo',
  'home.ctaStudio': 'Estructura lista · Configurar y generar',
  'home.flowTitle': 'Flujo completo',
  'home.flowChip': '3 partes conectadas',
  'home.flow5': '5. Parte 3: descargar / materiales',
  'home.flow5d': 'Descarga el resultado final o genera la lista de materiales desde el 3D',
  'scan.start': 'Iniciar escaneo completo',
  'part3.brand': 'ZhaiJing · Parte 3',
  'part3.title': '¿Te gusta el resultado? Descarga o elige materiales',
  'part3.lead': 'Continúa desde el render final de la Parte 2: descárgalo o genera la lista desde el espacio 3D.',
  'part3.download': 'Descargar render',
  'part3.materials': 'Elegir materiales · BOM automático',
  'materials.title': 'Lista de materiales',
  'materials.lead': 'Generada automáticamente desde el efecto y las medidas 3D. Toca para ver cotizaciones.',
  'studio.toPart3Download': 'Me gusta · Descargar en Parte 3',
  'studio.toPart3Materials': 'Parte 3 · Lista de materiales',
}

const fr: Dict = {
  ...en,
  'lang.title': 'Choisir la langue / Choose language',
  'lang.subtitle': 'Choisissez d’abord la langue de l’interface. Vous pouvez la changer en haut à tout moment.',
  'lang.continue': 'Confirmer la langue et continuer',
  'lang.change': 'Langue',
  'nav.home': 'Accueil',
  'nav.scan': 'Scan',
  'nav.floorplan': 'Plan',
  'nav.space': '3D',
  'nav.studio': 'Design',
  'part1.label': 'Partie 1 · Scan & rendu',
  'part2.label': 'Partie 2 · Modifier',
  'part3.label': 'Partie 3 · Télécharger & matériaux',
  'home.headline': 'Scannez votre maison, puis placez un style que vous aimez',
  'home.lead': 'Scannez chaque pièce pour un plan CAD/3D (~90 %). Choisissez les besoins, uploadez des refs et générez.',
  'home.ctaScan': 'Démarrer le scan complet',
  'home.ctaStudio': 'Structure prête · Configurer et générer',
  'home.flowTitle': 'Parcours complet',
  'home.flowChip': '3 parties liées',
  'home.flow5': '5. Partie 3 : télécharger / matériaux',
  'home.flow5d': 'Téléchargez le rendu final ou générez la liste depuis le 3D',
  'scan.start': 'Démarrer le scan complet',
  'part3.brand': 'ZhaiJing · Partie 3',
  'part3.title': 'Vous aimez le rendu ? Téléchargez ou choisissez les matériaux',
  'part3.lead': 'Reprend le rendu final de la Partie 2 : téléchargement ou liste auto depuis l’espace 3D.',
  'part3.download': 'Télécharger le rendu',
  'part3.materials': 'Choisir matériaux · BOM auto',
  'materials.title': 'Liste de matériaux',
  'materials.lead': 'Générée automatiquement depuis l’effet et les dimensions 3D.',
  'studio.toPart3Download': 'Validé · Télécharger (Partie 3)',
  'studio.toPart3Materials': 'Partie 3 · Liste matériaux',
}

const de: Dict = {
  ...en,
  'lang.title': 'Sprache wählen / Choose language',
  'lang.subtitle': 'Wählen Sie zuerst die Oberflächensprache. Sie können sie oben jederzeit ändern.',
  'lang.continue': 'Sprache bestätigen und weiter',
  'lang.change': 'Sprache',
  'nav.home': 'Start',
  'nav.scan': 'Scan',
  'nav.floorplan': 'Plan',
  'nav.space': '3D',
  'nav.studio': 'Design',
  'part1.label': 'Teil 1 · Scannen & Rendern',
  'part2.label': 'Teil 2 · Austauschen & Anpassen',
  'part3.label': 'Teil 3 · Download & Materialien',
  'home.headline': 'Scannen Sie Ihr Zuhause und setzen Sie einen Lieblingslook ein',
  'home.lead': 'Scannen Sie alle Räume für CAD/3D (~90 % Genauigkeit). Wünsche und Referenzen wählen, dann rendern.',
  'home.ctaScan': 'Ganzhaus-Scan starten',
  'home.ctaStudio': 'Struktur bereit · Konfigurieren & rendern',
  'home.flowTitle': 'Gesamter Ablauf',
  'home.flowChip': '3 verbundene Teile',
  'home.flow5': '5. Teil 3: Download / Materialien',
  'home.flow5d': 'Finales Bild laden oder Materialliste aus dem 3D erzeugen',
  'scan.start': 'Ganzhaus-Scan starten',
  'part3.brand': 'ZhaiJing · Teil 3',
  'part3.title': 'Gefällt das Finale? Download oder Materialien wählen',
  'part3.lead': 'Übernimmt das Finale aus Teil 2: Download oder automatische Materialliste aus dem 3D-Raum.',
  'part3.download': 'Render herunterladen',
  'part3.materials': 'Materialien wählen · Auto-BOM',
  'materials.title': 'Materialliste',
  'materials.lead': 'Automatisch aus 3D-Effekt und Maßen. Tippen für Händlerangebote.',
  'studio.toPart3Download': 'Passt · Teil 3 Download',
  'studio.toPart3Materials': 'Teil 3 · Materialliste',
}

const pt: Dict = {
  ...en,
  'lang.title': 'Escolher idioma / Choose language',
  'lang.subtitle': 'Escolha primeiro o idioma da interface. Pode mudar no topo a qualquer momento.',
  'lang.continue': 'Confirmar idioma e continuar',
  'lang.change': 'Idioma',
  'nav.home': 'Início',
  'nav.scan': 'Scan',
  'nav.floorplan': 'Planta',
  'nav.space': '3D',
  'nav.studio': 'Design',
  'part1.label': 'Parte 1 · Scan e render',
  'part2.label': 'Parte 2 · Trocar e ajustar',
  'part3.label': 'Parte 3 · Download e materiais',
  'home.headline': 'Escaneie sua casa e coloque um visual que você ama',
  'home.lead': 'Escaneie todos os cômodos para CAD/3D (~90% de precisão). Escolha necessidades, envie refs e gere renders.',
  'home.ctaScan': 'Iniciar scan completo',
  'home.ctaStudio': 'Estrutura pronta · Configurar e gerar',
  'home.flowTitle': 'Fluxo completo',
  'home.flowChip': '3 partes ligadas',
  'home.flow5': '5. Parte 3: download / materiais',
  'home.flow5d': 'Baixe o resultado final ou gere a lista a partir do 3D',
  'scan.start': 'Iniciar scan completo',
  'part3.brand': 'ZhaiJing · Parte 3',
  'part3.title': 'Gostou do final? Baixe ou escolha materiais',
  'part3.lead': 'Continua do render final da Parte 2: download ou lista automática do espaço 3D.',
  'part3.download': 'Baixar render',
  'part3.materials': 'Escolher materiais · BOM auto',
  'materials.title': 'Lista de materiais',
  'materials.lead': 'Gerada automaticamente a partir do efeito e das medidas 3D.',
  'studio.toPart3Download': 'Gostei · Download na Parte 3',
  'studio.toPart3Materials': 'Parte 3 · Lista de materiais',
}

export const MESSAGES: Record<Locale, Dict> = {
  zh,
  en,
  ja,
  ko,
  es,
  fr,
  de,
  pt,
}
