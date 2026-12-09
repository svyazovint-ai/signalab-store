import { ogImage, OG_SIZE } from '@/lib/ogImage'

export const runtime = 'nodejs'
export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Signalab: вимірювальні прилади для ВЧ, оптичних мереж і електрики'

export default async function Image() {
  return ogImage({
    kicker: 'Інтернет-магазин',
    title: 'Вимірювальні прилади для ВЧ, оптичних мереж і електрики',
    specs: [{ label: 'ВЧ і радіо', value: 'ваттметри, VNA, аналізатори' }, { label: 'Оптика', value: 'OTDR, сколювачі, PON' }, { label: 'Електрика', value: 'мультиметри, мегаомметри' }],
  })
}
