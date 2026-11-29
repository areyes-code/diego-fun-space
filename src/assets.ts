export function assetUrl(path: string): string {
  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`

  return `${baseUrl}${path.replace(/^\/+/, '')}`
}

export function assetVariantUrl(path: string, width: number, format: 'avif' | 'webp' = 'webp'): string {
  const normalizedPath = path.replace(/^\/+/, '')
  const extensionIndex = normalizedPath.lastIndexOf('.')
  const variantPath = extensionIndex >= 0
    ? `${normalizedPath.slice(0, extensionIndex)}-${width}.${format}`
    : `${normalizedPath}-${width}.${format}`

  return assetUrl(variantPath)
}

export function assetSrcSet(path: string, widths: number[], format: 'avif' | 'webp' = 'webp'): string {
  return widths.map((width) => `${assetVariantUrl(path, width, format)} ${width}w`).join(', ')
}
