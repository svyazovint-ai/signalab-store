import { SITE_URL } from '@/lib/payload'
import { header, llmsData, md, productLine } from '@/lib/llms'
import { metaDescription } from '@/lib/seo'

export const revalidate = 3600

export async function GET() {
  const { s, products, cats, articles } = await llmsData()
  const lines = [...header(s.siteName || 'Signalab'), '## Категорії', ...cats.map((c) => `- [${c.title}](${SITE_URL}/c/${c.slug}): ${metaDescription(c.intro, 200) ?? ''}`.trim()), '']
  for (const c of cats) {
    const ps = products.filter((p) => (typeof p.category === 'object' ? p.category?.id : p.category) === c.id)
    if (ps.length) lines.push(`## ${c.title}`, ...ps.map(productLine), '')
  }
  lines.push('## Гайди з вибору', ...articles.map((a) => `- [${a.title}](${SITE_URL}/guides/${a.slug}): ${metaDescription(a.shortAnswer, 200) ?? ''}`), '')
  lines.push('## Покупцям', `- [Доставка і оплата](${SITE_URL}/dostavka-i-oplata)`, `- [Гарантія і повернення](${SITE_URL}/harantiia)`, `- [Контакти і реквізити](${SITE_URL}/kontakty)`, '')
  lines.push('## Optional', `- [Повні дані всіх товарів](${SITE_URL}/llms-full.txt): характеристики, комплектація, поради інженера і часті питання в одному файлі.`)
  return md(lines.join('\n'))
}
