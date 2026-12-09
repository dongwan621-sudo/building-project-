export type LayoutKey = 'studio' | '1br' | '2br' | '3br' | '4br+' | 'house'

export interface Property {
  name: string
  area: string
  developer: string
  layout: LayoutKey
  layoutLabel: string
  rooms: string
  sqft: number
  price: number | null
  priceLabel: string | null
  psf: number | null
  keyDate: string
  note: string
}

export interface Threshold {
  price: number | null
  name: string
  area: string
  sqft: number
  count: number
  pricedCount: number
  label: string
}

export interface PropertyData {
  updatedAt: string
  title: string
  subtitle: string
  thresholds: Record<LayoutKey, Threshold>
  properties: Property[]
}
