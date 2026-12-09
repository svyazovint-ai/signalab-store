/** Скільки тексту в кожному розділі: вступ, текст під товарами, FAQ. */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
const payload = await getPayload({ config })
const walk = (n: any): string => (n?.text ?? '') + (n?.children ?? []).map(walk).join(' ')
const r = await payload.find({ collection: 'categories', limit: 100, sort: 'sortOrder', depth: 0 })
for (const c of r.docs as any[]) {
  const t = [c.intro ?? '', walk(c.body?.root), (c.faq ?? []).map((f: any) => f.question + ' ' + f.answer).join(' ')].join(' ').replace(/\s+/g, ' ')
  console.log(String(t.length).padStart(5), String((c.faq ?? []).length).padStart(2), c.title)
}
process.exit(0)
