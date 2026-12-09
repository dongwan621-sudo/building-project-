export type Locale =
  | 'zh'
  | 'en'
  | 'ja'
  | 'ko'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'

export interface LocaleOption {
  id: Locale
  nativeLabel: string
  englishLabel: string
  flag: string
}
