import type { Payload } from 'payload'

/**
 * «Таблиця товарів» — головне джерело цін і видимості товарів.
 *
 * Власник веде Google-таблицю: товар, розділ, ціна без ПДВ, «На сайте» (ДА/НЕТ), посилання.
 * Сайт читає її як CSV і для кожного рядка ставить ціну (source.price) і статус
 * (ДА → опубліковано, НЕТ → чернетка: товар зникає з каталогу, пошуку, sitemap, кошика).
 * Ключ рядка — slug з колонки «Ссылка» (…/p/<slug>). Товари, яких немає в таблиці, не чіпаємо.
 */

export type SheetRow = { line: number; slug: string; price: number | null; enabled: boolean | null; title: string }
export type SheetChange = { slug: string; title: string; price?: [number | null, number]; status?: [string, 'published' | 'draft'] }
export type SheetReport = {
  rows: number
  changes: SheetChange[]
  unchanged: number
  unknown: string[]
  notInSheet: string[]
  problems: string[]
}

/** Мінімальний RFC 4180 парсер (лапки, коми й переноси всередині лапок). */
export function parseCsv(text: string): string[][] {
  const out: string[][] = []
  let row: string[] = []
  let cell = ''
  let q = false
  const s = text.replace(/^﻿/, '')
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (q) {
      if (ch === '"') {
        if (s[i + 1] === '"') { cell += '"'; i++ } else q = false
      } else cell += ch
    } else if (ch === '"') q = true
    else if (ch === ',') { row.push(cell); cell = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++
      row.push(cell); out.push(row); row = []; cell = ''
    } else cell += ch
  }
  if (cell !== '' || row.length) { row.push(cell); out.push(row) }
  return out.filter((r) => r.some((c) => c.trim() !== ''))
}

const YES = ['да', 'так', 'yes', 'y', '1', 'true', 'истина', '+', '✓', '✔', 'вкл', 'on']
const NO = ['нет', 'ні', 'no', 'n', '0', 'false', 'ложь', '-', '—', 'выкл', 'off']

export function parseYesNo(v: string): boolean | null {
  const t = v.trim().toLowerCase()
  if (YES.includes(t)) return true
  if (NO.includes(t)) return false
  return null
}

/** «1 600», «1600,00», «1 600 грн», «1,600.50» → число; порожньо або сміття → null. */
export function parsePrice(v: string): number | null {
  let t = v.replace(/[\s  ]/g, '').replace(/(грн|₴|uah)\.?/gi, '')
  if (!t) return null
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '')
  else t = t.replace(',', '.')
  if (!/^\d+(\.\d+)?$/.test(t)) return null
  const n = Math.round(Number(t) * 100) / 100
  return Number.isFinite(n) && n > 0 ? n : null
}

export function slugFromLink(v: string): string {
  const t = v.trim()
  const m = t.match(/\/p\/([a-z0-9-]+)/i)
  if (m) return m[1].toLowerCase()
  return /^[a-z0-9-]+$/i.test(t) ? t.toLowerCase() : ''
}

const findCol = (head: string[], ...keys: string[]) => head.findIndex((h) => keys.some((k) => h.toLowerCase().includes(k)))

/** Розбирає CSV таблиці. Кидає помилку, якщо це не наша таблиця (наприклад, сторінка входу Google). */
export function readSheet(csv: string): { rows: SheetRow[]; problems: string[] } {
  if (/^\s*<(!doctype|html)/i.test(csv)) throw new Error('Замість таблиці прийшла HTML-сторінка: перевірте доступ до таблиці за посиланням.')
  const all = parseCsv(csv)
  const headAt = all.findIndex((r) => findCol(r, 'ссылк', 'посилан', 'link') >= 0 && findCol(r, 'цен', 'цін', 'price') >= 0)
  if (headAt < 0) throw new Error('У таблиці не знайдено колонок «Цена» і «Ссылка».')
  const head = all[headAt]
  const cLink = findCol(head, 'ссылк', 'посилан', 'link')
  const cPrice = findCol(head, 'цен', 'цін', 'price')
  const cOn = findCol(head, 'на сайт', 'показ', 'вкл', 'enabled')
  const cTitle = findCol(head, 'товар', 'назв', 'title')
  if (cOn < 0) throw new Error('У таблиці не знайдено колонки «На сайте».')
  const rows: SheetRow[] = []
  const problems: string[] = []
  all.slice(headAt + 1).forEach((r, i) => {
    const line = headAt + i + 2
    const slug = slugFromLink(r[cLink] ?? '')
    const title = (r[cTitle] ?? '').trim()
    if (!slug) {
      if (title) problems.push(`Рядок ${line} («${title}»): немає посилання на товар — пропущено.`)
      return
    }
    const rawPrice = (r[cPrice] ?? '').trim()
    const price = parsePrice(rawPrice)
    if (rawPrice && price === null) problems.push(`Рядок ${line} («${title || slug}»): ціну «${rawPrice}» не зрозуміло — ціну не змінено.`)
    const rawOn = (r[cOn] ?? '').trim()
    const enabled = parseYesNo(rawOn)
    if (enabled === null) problems.push(`Рядок ${line} («${title || slug}»): у «На сайте» має бути ДА або НЕТ, а стоїть «${rawOn}» — видимість не змінено.`)
    rows.push({ line, slug, price, enabled, title })
  })
  return { rows, problems }
}

/** Застосовує таблицю до товарів. dryRun — лише порахувати зміни. */
export async function applyPriceSheet(payload: Payload, csv: string, opts: { dryRun?: boolean } = {}): Promise<SheetReport> {
  const { rows, problems } = readSheet(csv)
  const all = await payload.find({
    collection: 'products',
    limit: 10000,
    depth: 0,
    pagination: false,
    select: { slug: true, title: true, _status: true, source: { price: true } },
  })
  const bySlug = new Map(all.docs.map((d) => [d.slug ?? '', d]))
  const seen = new Set<string>()
  const report: SheetReport = { rows: rows.length, changes: [], unchanged: 0, unknown: [], notInSheet: [], problems }

  for (const r of rows) {
    if (seen.has(r.slug)) { problems.push(`Рядок ${r.line}: товар ${r.slug} уже є вище в таблиці — цей рядок пропущено.`); continue }
    seen.add(r.slug)
    const p = bySlug.get(r.slug)
    if (!p) { report.unknown.push(`${r.title || r.slug} (рядок ${r.line})`); continue }
    const ch: SheetChange = { slug: r.slug, title: p.title }
    const curPrice = typeof p.source?.price === 'number' ? p.source.price : null
    if (r.price !== null && r.price !== curPrice) ch.price = [curPrice, r.price]
    const want = r.enabled === null ? null : r.enabled ? 'published' : 'draft'
    const hasPrice = (r.price ?? curPrice) !== null
    if (want === 'published' && !hasPrice) {
      problems.push(`Рядок ${r.line} («${p.title}»): без ціни товар не вмикаємо.`)
    } else if (want && want !== (p._status ?? 'draft')) ch.status = [p._status ?? 'draft', want]

    if (!ch.price && !ch.status) { report.unchanged++; continue }
    report.changes.push(ch)
    if (opts.dryRun) continue
    await payload.update({
      collection: 'products',
      id: p.id,
      data: {
        ...(ch.status ? { _status: ch.status[1] } : {}),
        ...(ch.price ? { source: { ...(p.source ?? {}), price: ch.price[1] } } : {}),
      } as never,
      context: { priceSheet: true },
    })
  }
  report.notInSheet = all.docs.filter((d) => !seen.has(d.slug ?? '')).map((d) => d.title)
  return report
}

export function formatReport(r: SheetReport): string {
  const lines = [`Рядків у таблиці: ${r.rows}. Змінено: ${r.changes.length}. Без змін: ${r.unchanged}.`]
  for (const c of r.changes) {
    const parts: string[] = []
    if (c.price) parts.push(`ціна ${c.price[0] ?? '—'} → ${c.price[1]}`)
    if (c.status) parts.push(c.status[1] === 'published' ? 'увімкнено' : 'вимкнено')
    lines.push(`• ${c.title}: ${parts.join(', ')}`)
  }
  if (r.unknown.length) lines.push(`Немає на сайті (перевірте посилання): ${r.unknown.join('; ')}`)
  if (r.notInSheet.length) lines.push(`Є на сайті, але немає в таблиці (${r.notInSheet.length}): ${r.notInSheet.join('; ')}`)
  if (r.problems.length) lines.push('Зауваження:', ...r.problems.map((p) => `• ${p}`))
  return lines.join('\n')
}

/** Звідки брати таблицю: PRICE_SHEET_URL (CSV-експорт Google) або локальний файл. */
export async function loadSheetCsv(src = process.env.PRICE_SHEET_URL ?? ''): Promise<string> {
  if (!src) throw new Error('Не задано PRICE_SHEET_URL.')
  if (/^https?:\/\//.test(src)) {
    const res = await fetch(toCsvUrl(src), { redirect: 'follow', cache: 'no-store' })
    if (!res.ok) throw new Error(`Таблиця недоступна: HTTP ${res.status}.`)
    return await res.text()
  }
  const { readFile } = await import('node:fs/promises')
  return readFile(src, 'utf8')
}

/** Звичайне посилання на Google-таблицю → посилання на CSV-експорт першого аркуша. */
export function toCsvUrl(url: string): string {
  const m = url.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]+)/)
  if (!m || /\/pub\?|output=csv|format=csv/.test(url)) return url
  const gid = url.match(/[#&?]gid=(\d+)/)?.[1] ?? '0'
  return `https://docs.google.com/spreadsheets/d/${m[1]}/export?format=csv&gid=${gid}`
}
