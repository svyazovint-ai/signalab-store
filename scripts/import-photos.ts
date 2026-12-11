/**
 * Імпорт фото товарів з папки: файли з назвою «<promId або slug>-<n>.jpg».
 * Кожне фото: обрізаємо зайві поля, ставимо на білий квадрат з полями 8%, до 2000×2000.
 * Метадані (EXIF/XMP/IPTC: камера, серійний номер, програма, GPS) sharp НЕ переносить: ми ніде не викликаємо
 * withMetadata/keepMetadata, тож файл на сайті чистий. Назва файлу — slug товару, не ID з Prom.
 * Перевірка: scripts/check-independence.ts.
 * Payload сам робить розміри 320, 640, 1080, 1600 у WebP, сайт віддає телефону менший файл.
 * Запуск: npx tsx scripts/import-photos.ts /шлях/до/папки
 */
import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const dir = process.argv[2]
if (!dir) throw new Error('Вкажіть папку з фото')
const payload = await getPayload({ config })
const { docs: products } = await payload.find({ collection: 'products', limit: 5000, depth: 0 })

const files = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
const byProduct = new Map<number, string[]>()
for (const f of files) {
  const key = f.replace(/-\d+\.[a-z]+$/i, '').replace(/\.[a-z]+$/i, '')
  const p = products.find((x) => String(x.source?.promId) === key || x.slug === key)
  if (!p) { console.warn('Не знайшов товар для', f); continue }
  byProduct.set(p.id, [...(byProduct.get(p.id) ?? []), f])
}

for (const [id, list] of byProduct) {
  const p = products.find((x) => x.id === id)!
  const ids: number[] = []
  for (const [i, f] of list.entries()) {
    const trimmed = await sharp(path.join(dir, f)).rotate().flatten({ background: '#ffffff' }).trim({ threshold: 12 }).toBuffer({ resolveWithObject: true })
    const side = Math.min(2000, Math.round(Math.max(trimmed.info.width, trimmed.info.height) / 0.84))
    const inner = Math.round(side * 0.84)
    const fitted = await sharp(trimmed.data).resize(inner, inner, { fit: 'inside', withoutEnlargement: true }).toBuffer()
    const square = await sharp({ create: { width: side, height: side, channels: 3, background: '#ffffff' } })
      .composite([{ input: fitted, gravity: 'center' }]).jpeg({ quality: 90 }).toBuffer()
    const media = await payload.create({
      collection: 'media',
      data: { alt: list.length > 1 ? `${p.title}, фото ${i + 1}` : p.title, origin: 'own' } as never,
      file: { data: square, mimetype: 'image/jpeg', name: `${p.slug}-${i + 1}.jpg`, size: square.length },
    })
    ids.push(media.id as number)
  }
  await payload.update({ collection: 'products', id, data: { images: ids } as never })
  console.log(`${p.title}: ${ids.length} фото`)
}
process.exit(0)
