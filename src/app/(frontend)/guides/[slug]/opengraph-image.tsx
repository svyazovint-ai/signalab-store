import type { Article } from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'
import { ogImage, OG_SIZE } from '@/lib/ogImage'

export const runtime = 'nodejs'
export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Гайд Signalab з вибору вимірювального приладу'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayloadClient()
  const a = (await payload.find({ collection: 'articles', where: { slug: { equals: slug } }, limit: 1, depth: 0 })).docs[0] as Article | undefined
  return ogImage({
    kicker: a?.kind === 'comparison' ? 'Порівняння' : 'Гайд з вибору',
    title: a?.title ?? 'Гайди Signalab',
    footer: a?.readingMinutes ? `${a.readingMinutes} хв читання. Перевірено інженером Signalab.` : 'Перевірено інженером Signalab.',
  })
}
