/** Скільки власного тексту в картці (без характеристик): shortAnswer, сценарії, опис, комплект, нотатка, FAQ. */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
const payload = await getPayload({ config })
const walk = (n: any): string => (n?.text ?? '') + (n?.children ?? []).map(walk).join(' ')
const r = await payload.find({ collection: 'products', limit: 500, depth: 1 })
const rows = r.docs.map((p: any) => {
  const parts = [p.shortAnswer ?? '', (p.useCases ?? []).map((u: any) => u.text).join(' '), walk(p.description?.root), p.kit ?? '', p.expertNote?.text ?? '', (p.faq ?? []).map((f: any) => f.question + ' ' + f.answer).join(' ')]
  return { n: parts.join(' ').replace(/\s+/g, ' ').length, d: walk(p.description?.root).length, faq: (p.faq ?? []).length, cat: p.category?.title, t: p.title, pid: p.source?.promId }
})
rows.sort((a, b) => a.n - b.n)
for (const x of rows) console.log(String(x.n).padStart(5), String(x.d).padStart(5), String(x.faq).padStart(2), x.pid, (x.cat ?? '').slice(0, 18).padEnd(18), x.t.slice(0, 60))
const ok = rows.filter((x) => x.n >= 4000).length
console.log(`>=4000: ${ok}/${rows.length}; avg ${Math.round(rows.reduce((a, b) => a + b.n, 0) / rows.length)}`)
process.exit(0)
