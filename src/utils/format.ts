export function formatPrice(price: number | null, label?: string | null): string {
  if (price == null) {
    return label || '招標'
  }
  if (price >= 10_000_000) {
    const yi = price / 100_000_000
    if (yi >= 1) {
      return `${trimNum(yi)} 億`
    }
    return `${trimNum(price / 10_000)} 萬`
  }
  return `${trimNum(price / 10_000)} 萬`
}

export function formatPriceFull(price: number | null, label?: string | null): string {
  if (price == null) return label || '招標'
  return `$${price.toLocaleString('en-HK')}`
}

export function formatPsf(psf: number | null): string {
  if (psf == null) return '—'
  return `$${psf.toLocaleString('en-HK')}`
}

export function formatSqft(sqft: number): string {
  return `${sqft.toLocaleString('en-HK')} 呎`
}

function trimNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '')
}
