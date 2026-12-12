/**
 * «Таблиця товарів» з командного рядка.
 *
 *   npx tsx scripts/price-sheet.ts export [файл.csv]        — вивантажити всі товари (для створення/доповнення таблиці)
 *   npx tsx scripts/price-sheet.ts apply [файл.csv|URL] [--dry] — застосувати таблицю до бази (типово PRICE_SHEET_URL)
 *
 * Після seed-скриптів (вони перестворюють товари) запускайте apply, щоб повернути ціни й вкл/викл з таблиці.
 */
import 'dotenv/config'
import { writeFile } from 'node:fs/promises'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import { applyPriceSheet, formatReport, loadSheetCsv } from '../src/lib/priceSheet'

const [cmd, arg, flag] = process.argv.slice(2)
const payload = await getPayload({ config })
const SITE = 'https://signalab.com.ua'
const q = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

if (cmd === 'export') {
  const [prods, cats] = await Promise.all([
    payload.find({ collection: 'products', limit: 10000, pagination: false, depth: 0, draft: true, sort: 'title' }),
    payload.find({ collection: 'categories', limit: 1000, pagination: false, depth: 0 }),
  ])
  const catTitle = new Map(cats.docs.map((c) => [c.id, c.title]))
  const rows = prods.docs
    .map((p) => {
      const cat = typeof p.category === 'object' ? p.category?.id : p.category
      return [p.title, (cat && catTitle.get(cat)) || '', p.source?.price ?? '', p._status === 'published' ? 'ДА' : 'НЕТ', `${SITE}/p/${p.slug}`]
    })
    .sort((a, b) => String(a[1]).localeCompare(String(b[1]), 'uk') || String(a[0]).localeCompare(String(b[0]), 'uk'))
  const csv = [['Товар', 'Раздел', 'Цена без НДС, грн', 'На сайте', 'Ссылка (не менять)'], ...rows].map((r) => r.map((c) => q(String(c))).join(',')).join('\n') + '\n'
  if (arg) await writeFile(arg, csv)
  else process.stdout.write(csv)
  console.error(`Товарів: ${rows.length}`)
} else if (cmd === 'apply') {
  const report = await applyPriceSheet(payload, await loadSheetCsv(arg || undefined), { dryRun: flag === '--dry' || arg === '--dry' })
  console.log(formatReport(report))
} else {
  console.error('Використання: export [файл.csv] | apply [файл.csv|URL] [--dry]')
  process.exitCode = 1
}
process.exit()
