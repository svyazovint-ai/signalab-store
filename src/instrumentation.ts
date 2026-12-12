/**
 * Автосинхронізація з «Таблицею товарів»: якщо задано PRICE_SHEET_URL, сервер сам
 * кожні PRICE_SHEET_EVERY_MIN хвилин (типово 5) викликає /sync/price-sheet.
 * Ціни й увімкнення/вимкнення товарів з таблиці з’являються на сайті без участі людини.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || !process.env.PRICE_SHEET_URL) return
  const key = process.env.PRICE_SHEET_SYNC_KEY || process.env.PAYLOAD_SECRET
  if (!key) return
  const every = Math.max(1, Number(process.env.PRICE_SHEET_EVERY_MIN) || 5) * 60_000
  const url = `http://127.0.0.1:${process.env.PORT || 3000}/sync/price-sheet`
  const run = () =>
    fetch(url, { method: 'POST', headers: { 'x-sync-key': key } })
      .then((r) => r.json())
      .then((j: { changed?: number; error?: string }) => {
        if (j.error) console.error('[таблиця товарів]', j.error)
        else if (j.changed) console.log(`[таблиця товарів] змінено товарів: ${j.changed}`)
      })
      .catch((e) => console.error('[таблиця товарів] не вдалося синхронізувати:', e?.message ?? e))
  setTimeout(run, 30_000)
  setInterval(run, every)
}
