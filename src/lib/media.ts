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
