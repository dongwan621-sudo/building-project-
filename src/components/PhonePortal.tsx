import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** 将弹层挂到手机壳内，避免被页面滚动区域裁切 */
export function PhonePortal({ children }: { children: ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(null)

  useEffect(() => {
    setHost(document.getElementById('phone-root'))
  }, [])

  if (!host) return null
  return createPortal(children, host)
}
