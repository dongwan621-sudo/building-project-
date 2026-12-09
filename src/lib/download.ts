/** 下载效果图（支持同源路径与 data URL） */
export async function downloadImage(src: string, filename: string) {
  const res = await fetch(src)
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.jpg') || filename.endsWith('.png')
    ? filename
    : `${filename}.jpg`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
