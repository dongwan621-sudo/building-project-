import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  CHOSEN_KEY,
  detectInitialLocale,
  hasChosenLanguage,
  LOCALES,
  STORAGE_KEY,
} from './locales'
import { MESSAGES, type MessageKey } from './messages'
import type { Locale } from './types'

interface LocaleContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: MessageKey) => string
  locales: typeof LOCALES
  languageChosen: boolean
  confirmLanguage: () => void
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() =>
    hasChosenLanguage() ? detectInitialLocale() : 'zh',
  )
  const [languageChosen, setLanguageChosen] = useState(hasChosenLanguage)

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next)
      if (typeof document !== 'undefined') {
        document.documentElement.lang = next === 'zh' ? 'zh-CN' : next
      }
      // 安装确认前只预览，不写入“已选择”
      if (!languageChosen) return
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* ignore */
      }
    },
    [languageChosen],
  )

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : locale
  }, [locale])

  const confirmLanguage = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, locale)
      localStorage.setItem(CHOSEN_KEY, '1')
    } catch {
      /* ignore */
    }
    setLanguageChosen(true)
  }, [locale])

  const t = useCallback(
    (key: MessageKey) =>
      MESSAGES[locale][key] ?? MESSAGES.en[key] ?? MESSAGES.zh[key] ?? key,
    [locale],
  )

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t,
      locales: LOCALES,
      languageChosen,
      confirmLanguage,
    }),
    [locale, setLocale, t, languageChosen, confirmLanguage],
  )

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  )
}

export function useLocale() {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider')
  return ctx
}
