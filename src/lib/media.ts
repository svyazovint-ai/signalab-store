import type { Media } from '@/payload-types'

export const mediaUrl = (m: unknown, size?: 'thumb' | 'card' | 'large'): string | null => {
  if (!m || typeof m !== 'object') return null
  const media = m as Media
  const sized = size ? media.sizes?.[size]?.url : null
  return sized || media.url || null
}

export const firstImage = (images: unknown): Media | null => {
  if (!Array.isArray(images)) return null
  const m = images.find((x) => x && typeof x === 'object')
  return (m as Media) ?? null
}

/** srcset з усіх розмірів Payload: телефон бере менший файл, ПК більший. */
export const mediaSrcSet = (m: unknown): string | undefined => {
  if (!m || typeof m !== 'object') return undefined
  const media = m as Media
  const parts = (['thumb', 'card', 'medium', 'large'] as const)
    .map((k) => (media.sizes as Record<string, { url?: string | null; width?: number | null }> | undefined)?.[k])
    .filter((x): x is { url: string; width: number } => !!x?.url && !!x?.width)
    .map((x) => `${x.url} ${x.width}w`)
  return parts.length ? parts.join(', ') : undefined
}
