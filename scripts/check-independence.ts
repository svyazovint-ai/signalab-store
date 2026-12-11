/**
 * Перевірка незалежності Signalab від AllTest і momm перед запуском (план «Signalab: як не склеїтися…»).
 *
 * 1. Унікальність текстів: власні тексти кожного товару проти оригінального опису з Prom (source.description),
 *    за шинглами з 5 слів. Поріг: не більше 10 % збігів.
 * 2. Витоки на сайті: обхід sitemap + службових файлів, пошук згадок alltest / momm / prom.ua
 *    і будь-яких посилань на ці домени (HTML, JSON-LD, RSC-дані, llms.txt, robots, sitemap).
 * 3. Фото: кожен файл з /api/media/file/, що є на сторінках, перевіряємо на EXIF / XMP / IPTC.
 *
 * Оригінали: поле source.description (заповнює синхронізація з Prom API) або папка з файлами <promId>.txt:
 *   npx tsx scripts/check-independence.ts http://localhost:3000 --orig /шлях/до/оригіналів
 * Запуск (сайт має працювати): npx tsx scripts/check-independence.ts http://localhost:3000
 * Код виходу 1, якщо знайдено проблеми.
 */
import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const args = process.argv.slice(2)
const origIdx = args.indexOf('--orig')
const ORIG_DIR = origIdx >= 0 ? args.splice(origIdx, 2)[1] : null
const BASE = (args[0] || 'http://localhost:3000').replace(/\/$/, '')
const LEAK = /alltest|олтест|алтест|momm\.com|momm\b|prom\.ua|images\.prom|promportal/i
const SHINGLE_LIMIT = 0.1
let problems = 0
const fail = (msg: string) => { problems++; console.log('  ✗ ' + msg) }

// ---------- 1. Унікальність текстів ----------
const words = (t: string) => t.toLowerCase().replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(/\s+/).filter(Boolean)
const shingles = (t: string) => { const w = words(t); const s = new Set<string>(); for (let i = 0; i + 5 <= w.length; i++) s.add(w.slice(i, i + 5).join(' ')); return s }
const collect = (v: unknown, skip: Set<string>, out: string[] = []): string[] => {
  if (typeof v === 'string') { if (v.length > 30 && !/^https?:\/\//.test(v)) out.push(v) }
  else if (Array.isArray(v)) v.forEach((x) => collect(x, skip, out))
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!skip.has(k)) collect(x, skip, out)
  return out
}

console.log('1. Унікальність текстів товарів проти оригіналу з Prom')
const payload = await getPayload({ config })
const { docs } = await payload.find({ collection: 'products', limit: 5000, depth: 0 })
const SKIP = new Set(['source', 'specs', 'slug', 'images', 'documents', 'id', 'createdAt', 'updatedAt', 'videoUrl'])
let worst = 0; let checked = 0
for (const p of docs) {
  const file = ORIG_DIR && p.source?.promId ? path.join(ORIG_DIR, `${p.source.promId}.txt`) : null
  const orig = p.source?.description || (file && fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '')
  if (!orig) continue
  checked++
  const own = shingles(collect(p, SKIP).join(' \n '))
  const src = shingles(orig)
  if (!own.size) continue
  let hit = 0; for (const s of own) if (src.has(s)) hit++
  const share = hit / own.size
  worst = Math.max(worst, share)
  if (share > SHINGLE_LIMIT) fail(`${p.title}: ${(share * 100).toFixed(1)} % збігів з описом у Prom`)
}
if (!checked) console.log('  ! Оригіналів немає (source.description порожнє, --orig не задано): порівняння пропущено.')
console.log(`  перевірено ${checked} товарів, найбільший збіг ${(worst * 100).toFixed(1)} % (поріг ${SHINGLE_LIMIT * 100} %)`)

// ---------- 2. Витоки на сторінках ----------
console.log('2. Згадки і посилання на AllTest / momm / Prom на сайті')
const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text()
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, BASE))
const extra = ['/robots.txt', '/llms.txt', '/llms-full.txt', '/sitemap.xml', '/prodavets', '/kontakty', '/cart']
const images = new Set<string>()
for (const u of [...urls, ...extra.map((e) => BASE + e)]) {
  const res = await fetch(u)
  const body = await res.text()
  const m = body.match(LEAK)
  if (m) {
    const i = body.search(LEAK)
    fail(`${u.replace(BASE, '')}: «${body.slice(Math.max(0, i - 60), i + 60).replace(/\s+/g, ' ')}»`)
  }
  for (const im of body.matchAll(/\/api\/media\/file\/[^"'\s,?)\\]+/g)) images.add(im[0])
}
console.log(`  перевірено ${urls.length + extra.length} адрес`)

// ---------- 3. Метадані фото ----------
console.log('3. EXIF / XMP / IPTC у фото')
let withMeta = 0
for (const im of images) {
  const buf = Buffer.from(await (await fetch(BASE + decodeURI(im).replace(/ /g, '%20'))).arrayBuffer())
  try {
    const meta = await sharp(buf).metadata()
    if (meta.exif || meta.xmp || meta.iptc) { withMeta++; if (withMeta <= 20) fail(`${im}: є метадані (${[meta.exif && 'EXIF', meta.xmp && 'XMP', meta.iptc && 'IPTC'].filter(Boolean).join(', ')})`) }
  } catch { /* не зображення (PDF тощо) */ }
}
console.log(`  перевірено ${images.size} файлів, з метаданими: ${withMeta}`)

console.log(problems ? `\nЗнайдено проблем: ${problems}` : '\nВсе чисто: збігів, витоків і метаданих немає.')
process.exit(problems ? 1 : 0)
