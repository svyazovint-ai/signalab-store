import { SITE_URL } from '@/lib/payload'
import { header, llmsData, md, productFull } from '@/lib/llms'

export const revalidate = 3600

export async function GET() {
  const { s, products, articles } = await llmsData()
  const parts = [header(s.siteName || 'Signalab').join('\n'), ...products.map(productFull)]
  for (const a of articles) {
    const rows = a.comparison?.rows ?? []
    const cols = a.comparison?.columns ?? []
    const table = rows.length && cols.length
      ? ['', `| ${cols.map((c) => c.label).join(' | ')} |`, `| ${cols.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${(r.cells ?? []).map((c) => c.value).join(' | ')} |`)].join('\n')
      : ''
    parts.push([`## Гайд: ${a.title}`, '', `URL: ${SITE_URL}/guides/${a.slug}`, '', a.shortAnswer ?? '', table].join('\n').trim())
  }
  return md(parts.join('\n\n---\n\n') + '\n')
}
