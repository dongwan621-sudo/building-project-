import type { Locale, LocaleOption } from './types'

export const LOCALES: LocaleOption[] = [
  { id: 'zh', nativeLabel: '简体中文', englishLabel: 'Chinese', flag: 'CN' },
  { id: 'en', nativeLabel: 'English', englishLabel: 'English', flag: 'EN' },
  { id: 'ja', nativeLabel: '日本語', englishLabel: 'Japanese', flag: 'JP' },
  { id: 'ko', nativeLabel: '한국어', englishLabel: 'Korean', flag: 'KR' },
  { id: 'es', nativeLabel: 'Español', englishLabel: 'Spanish', flag: 'ES' },
  { id: 'fr', nativeLabel: 'Français', englishLabel: 'French', flag: 'FR' },
  { id: 'de', nativeLabel: 'Deutsch', englishLabel: 'German', flag: 'DE' },
  { id: 'pt', nativeLabel: 'Português', englishLabel: 'Portuguese', flag: 'PT' },
]

export const DEFAULT_LOCALE: Locale = 'zh'
export const STORAGE_KEY = 'zhaijing-locale'
export const CHOSEN_KEY = 'zhaijing-locale-chosen'

export function detectInitialLocale(): Locale {
  try {
    // First-launch install screen: keep Chinese product brand/UI until user confirms.
    if (localStorage.getItem(CHOSEN_KEY) !== '1') return DEFAULT_LOCALE
    const saved = localStorage.getItem(STORAGE_KEY) as Locale | null
    if (saved && LOCALES.some((l) => l.id === saved)) return saved
  } catch {
    /* ignore */
  }
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'zh').toLowerCase()
  if (nav.startsWith('zh')) return 'zh'
  if (nav.startsWith('ja')) return 'ja'
  if (nav.startsWith('ko')) return 'ko'
  if (nav.startsWith('es')) return 'es'
  if (nav.startsWith('fr')) return 'fr'
  if (nav.startsWith('de')) return 'de'
  if (nav.startsWith('pt')) return 'pt'
  if (nav.startsWith('en')) return 'en'
  return DEFAULT_LOCALE
}

export function hasChosenLanguage(): boolean {
  try {
    return localStorage.getItem(CHOSEN_KEY) === '1'
  } catch {
    return false
  }
}
