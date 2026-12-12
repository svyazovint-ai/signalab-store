import { revalidatePath } from 'next/cache'
import { NextResponse } from 'next/server'
import { getPayloadClient } from '@/lib/payload'
import { applyPriceSheet, formatReport, loadSheetCsv } from '@/lib/priceSheet'

export const dynamic = 'force-dynamic'

let lastCsv = ''

/**
 * Синхронізація з «Таблицею товарів» (ціна без ПДВ + «На сайте»).
 * Викликається таймером із src/instrumentation.ts кожні PRICE_SHEET_EVERY_MIN хвилин
 * або вручну: POST /sync/price-sheet з заголовком x-sync-key: <PRICE_SHEET_SYNC_KEY>.
 */
export async function POST(req: Request) {
  const key = process.env.PRICE_SHEET_SYNC_KEY || process.env.PAYLOAD_SECRET
  if (!key || req.headers.get('x-sync-key') !== key) return new NextResponse('Forbidden', { status: 403 })
  const payload = await getPayloadClient()
  try {
    const csv = await loadSheetCsv()
    const force = new URL(req.url).searchParams.has('force')
    if (!force && csv === lastCsv) return NextResponse.json({ ok: true, skipped: 'Таблиця не змінилась' })
    const report = await applyPriceSheet(payload, csv)
    lastCsv = csv
    const text = formatReport(report)
    if (report.changes.length) {
      revalidatePath('/', 'layout')
      await payload.create({
        collection: 'sync-runs',
        data: { kind: 'sheet', status: report.problems.length ? 'partial' : 'ok', updated: report.changes.length, unchanged: report.unchanged, errors: report.problems.length + report.unknown.length, log: text },
      })
    }
    return NextResponse.json({ ok: true, changed: report.changes.length, report: text })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    await payload.create({ collection: 'sync-runs', data: { kind: 'sheet', status: 'failed', errors: 1, log: msg } }).catch(() => {})
    return NextResponse.json({ ok: false, error: msg }, { status: 500 })
  }
}
