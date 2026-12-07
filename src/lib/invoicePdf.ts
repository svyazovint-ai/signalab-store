import PDFDocument from 'pdfkit'
import path from 'path'
import type { OrderRequest, SiteSetting } from '@/payload-types'
import { amountInWords } from './amountInWords'

// Шрифти DejaVu (кирилиця) лежать у репозиторії: assets/fonts.
const fontDir = path.join(process.cwd(), 'assets', 'fonts')
const REGULAR = path.join(fontDir, 'DejaVuSans.ttf')
const BOLD = path.join(fontDir, 'DejaVuSans-Bold.ttf')

const money = (n: number) =>
  new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)

/**
 * Рахунок на оплату (PDF). Для платника ПДВ ціни вважаються такими, що включають ПДВ,
 * виділяємо "у т.ч. ПДВ 20%" = сума / 6.
 */
export const renderInvoicePdf = (order: OrderRequest, settings: SiteSetting): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40, info: { Title: `Рахунок ${order.number}` } })
    const chunks: Buffer[] = []
    doc.on('data', (c: Buffer) => chunks.push(c))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
    doc.registerFont('r', REGULAR)
    doc.registerFont('b', BOLD)

    const legal = settings.legal ?? {}
    const W = doc.page.width - 80
    const date = new Date(order.createdAt).toLocaleDateString('uk-UA')

    doc.font('b').fontSize(15).text(`Рахунок на оплату № ${order.number} від ${date}`, { align: 'left' })
    doc.moveDown(0.8)

    const party = (label: string, lines: string[]) => {
      const y = doc.y
      doc.font('b').fontSize(10).text(label, 40, y, { width: 110 })
      doc.font('r').fontSize(10).text(lines.filter(Boolean).join('\n'), 150, y, { width: W - 110 })
      doc.moveDown(0.6)
    }
    party('Постачальник:', [
      legal.name || '[НАЗВА ПОСТАЧАЛЬНИКА]',
      `Код: ${legal.code || '[ІПН / ЄДРПОУ]'}`,
      `IBAN: ${legal.iban || '[IBAN]'}${legal.bank ? `, ${legal.bank}` : ''}`,
      legal.vatPayer ? 'Платник ПДВ' : 'Не є платником ПДВ',
      [settings.phone, settings.email].filter(Boolean).join(', '),
    ])
    party('Покупець:', [
      order.buyerType === 'organization' ? order.organizationName || '' : order.contactName,
      order.buyerType === 'organization' && order.edrpou ? `Код: ${order.edrpou}` : '',
      order.buyerType === 'organization' ? `Контакт: ${order.contactName}` : '',
      order.phone,
    ])
    party('Доставка:', [`Нова Пошта: ${[order.delivery?.city, order.delivery?.warehouse].filter(Boolean).join(', ') || 'за домовленістю'}`])
    doc.moveDown(0.4)

    // Таблиця
    const cols = [
      { t: '№', w: 24, a: 'center' as const },
      { t: 'Товар', w: W - 24 - 40 - 40 - 80 - 90, a: 'left' as const },
      { t: 'Од.', w: 40, a: 'center' as const },
      { t: 'К-сть', w: 40, a: 'center' as const },
      { t: 'Ціна, грн', w: 80, a: 'right' as const },
      { t: 'Сума, грн', w: 90, a: 'right' as const },
    ]
    const row = (cells: string[], bold = false) => {
      const font = bold ? 'b' : 'r'
      doc.font(font).fontSize(9)
      const heights = cells.map((c, i) => doc.heightOfString(c, { width: cols[i].w - 8 }))
      const h = Math.max(...heights) + 8
      if (doc.y + h > doc.page.height - 60) doc.addPage()
      const y = doc.y
      let x = 40
      cells.forEach((c, i) => {
        doc.rect(x, y, cols[i].w, h).strokeColor('#999').lineWidth(0.5).stroke()
        doc.font(font).fontSize(9).fillColor('#000').text(c, x + 4, y + 4, { width: cols[i].w - 8, align: cols[i].a })
        x += cols[i].w
      })
      doc.x = 40
      doc.y = y + h
    }
    row(cols.map((c) => c.t), true)
    const items = order.items ?? []
    items.forEach((it, i) => row([String(i + 1), it.title || it.sku || 'Товар', 'шт', String(it.qty), money(it.price), money(it.price * it.qty)]))

    const total = items.reduce((s, it) => s + it.price * it.qty, 0)
    doc.moveDown(0.6)
    const right = (label: string, value: string, bold = false) => {
      doc.font(bold ? 'b' : 'r').fontSize(10).text(`${label}  ${value}`, 40, doc.y, { width: W, align: 'right' })
    }
    right('Разом:', money(total), true)
    right(legal.vatPayer ? 'У тому числі ПДВ 20%:' : 'ПДВ:', legal.vatPayer ? money(total / 6) : 'без ПДВ')
    doc.moveDown(0.8)
    doc.font('r').fontSize(10).text(`Всього найменувань ${items.length}, на суму ${money(total)} грн.`, 40)
    doc.font('b').text(amountInWords(total) + (legal.vatPayer ? `, у т.ч. ПДВ ${money(total / 6)} грн.` : ', без ПДВ.'))
    doc.moveDown(1)
    doc.font('r').fontSize(9).fillColor('#444').text(
      'Рахунок дійсний протягом 3 банківських днів. Відвантаження після підтвердження наявності менеджером і надходження оплати. ' +
        'У призначенні платежу вкажіть номер рахунку.',
      { width: W },
    )
    doc.moveDown(2)
    doc.fillColor('#000').fontSize(10).text('Виписав(ла): ______________________', 40)
    doc.end()
  })
