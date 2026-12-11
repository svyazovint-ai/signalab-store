import { NextResponse } from 'next/server'
import { getPayloadClient, getSettings, SITE_URL } from '@/lib/payload'
import { formatPrice } from '@/lib/format'

type Body = {
  buyerType?: string
  edrpou?: string
  organizationName?: string
  contactName?: string
  phone?: string
  email?: string
  city?: string
  warehouse?: string
  payment?: string
  comment?: string
  website?: string // пастка для ботів
  items?: { id?: unknown; qty?: unknown }[]
  landingPage?: string
  referrer?: string
}

// Простий захист від флуду: не більше 5 прийнятих заявок з однієї IP за 10 хвилин (у межах одного процесу).
// Спроби з помилками у формі не рахуються, щоб покупець, який виправляє телефон, не отримав блокування.
const hits = new Map<string, number[]>()
const recentHits = (ip: string) => {
  const recent = (hits.get(ip) ?? []).filter((t) => Date.now() - t < 10 * 60_000)
  hits.set(ip, recent)
  return recent
}
const limited = (ip: string) => recentHits(ip).length >= 5
const countHit = (ip: string) => hits.set(ip, [...recentHits(ip), Date.now()])

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export async function POST(req: Request) {
  const ip = req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (limited(ip)) return NextResponse.json({ error: 'Забагато заявок. Спробуйте за кілька хвилин або зателефонуйте нам.' }, { status: 429 })

  let body: Body
  try {
    body = (await req.json()) as Body
  } catch {
    return NextResponse.json({ error: 'Некоректні дані.' }, { status: 400 })
  }
  if (str(body.website)) return NextResponse.json({ ok: true }) // бот: мовчки ігноруємо

  const errors: Record<string, string> = {}
  const buyerType = body.buyerType === 'organization' ? 'organization' : 'person'
  const contactName = str(body.contactName, 120)
  const phoneDigits = str(body.phone, 40).replace(/\D/g, '')
  const email = str(body.email, 200)
  const payment = body.payment === 'invoice' ? 'invoice' : 'cod'
  const edrpou = str(body.edrpou, 20).replace(/\D/g, '')
  if (contactName.length < 2) errors.contactName = 'Вкажіть ім’я.'
  if (phoneDigits.length < 10 || phoneDigits.length > 13) errors.phone = 'Вкажіть телефон, наприклад +380 67 123 45 67.'
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Перевірте email.'
  if (payment === 'invoice' && !email) errors.email = 'Для рахунку потрібен email.'
  if (buyerType === 'organization' && edrpou.length !== 8 && edrpou.length !== 10) errors.edrpou = 'ЄДРПОУ має 8 цифр, ІПН ФОП — 10.'

  const lines = (Array.isArray(body.items) ? body.items : [])
    .map((i) => ({ id: Number(i?.id), qty: Math.min(999, Math.max(1, Math.floor(Number(i?.qty) || 1))) }))
    .filter((i) => Number.isInteger(i.id) && i.id > 0)
    .slice(0, 30)
  if (!lines.length) errors.items = 'Кошик порожній.'
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 })
  countHit(ip)

  const payload = await getPayloadClient()
  // Ціни беремо з бази, а не з браузера.
  const found = await payload.find({
    collection: 'products',
    where: { id: { in: lines.map((l) => l.id) }, _status: { equals: 'published' } },
    limit: 30,
    depth: 0,
    overrideAccess: false,
  })
  const items = lines
    .map((l) => {
      const p = found.docs.find((d) => d.id === l.id)
      if (!p || typeof p.source?.price !== 'number' || p.source.availability === 'out_of_stock') return null
      return { product: p.id, sku: p.source.sku ?? undefined, title: p.title, qty: l.qty, price: p.source.price }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
  if (!items.length) return NextResponse.json({ errors: { items: 'Товари з кошика зараз недоступні. Зателефонуйте нам.' } }, { status: 422 })

  const order = await payload.create({
    collection: 'order-requests',
    data: {
      buyerType,
      edrpou: buyerType === 'organization' ? edrpou : undefined,
      organizationName: buyerType === 'organization' ? str(body.organizationName, 200) : undefined,
      contactName,
      phone: `+${phoneDigits.startsWith('380') ? phoneDigits : `38${phoneDigits}`}`,
      email: email || undefined,
      payment,
      delivery: { city: str(body.city, 120), warehouse: str(body.warehouse, 200) },
      comment: str(body.comment, 2000),
      items,
      attribution: { landingPage: str(body.landingPage, 300), referrer: str(body.referrer, 300) },
    },
  })
  const full = await payload.findByID({ collection: 'order-requests', id: order.id, depth: 0, showHiddenFields: true })
  const invoiceUrl = `${SITE_URL}/invoice/${order.number}?t=${full.accessToken}`

  // Листи: менеджерам і покупцю. Помилка пошти не скасовує заявку.
  const settings = await getSettings()
  const list = items.map((i) => `<li>${escapeHtml(i.title)} × ${i.qty} — ${formatPrice(i.price * i.qty)}</li>`).join('')
  const totalText = formatPrice(order.total ?? 0)
  const managerTo = (settings.orderNotifyEmails ?? []).map((e) => e.email).filter(Boolean)
  try {
    if (managerTo.length)
      await payload.sendEmail({
        to: managerTo,
        subject: `Нова заявка ${order.number} на ${totalText}`,
        html: `<p><b>${escapeHtml(contactName)}</b>, ${escapeHtml(order.phone)}${email ? `, ${escapeHtml(email)}` : ''}</p>
<p>${buyerType === 'organization' ? `Організація: ${escapeHtml(order.organizationName ?? '')}, код ${edrpou}` : 'Фізична особа'} · Оплата: ${payment === 'invoice' ? 'рахунок' : 'накладений платіж'}</p>
<ul>${list}</ul><p>Разом: <b>${totalText}</b></p><p><a href="${SITE_URL}/admin/collections/order-requests/${order.id}">Відкрити в адмінці</a></p>`,
      })
    if (email)
      await payload.sendEmail({
        to: email,
        subject: `Заявка ${order.number} прийнята`,
        html: `<p>Дякуємо! Ми отримали вашу заявку ${order.number}.</p><ul>${list}</ul><p>Разом: <b>${totalText}</b></p>
<p>Менеджер підтвердить наявність і термін відправки найближчим часом.</p>
<p><a href="${invoiceUrl}">${payment === 'invoice' ? 'Завантажити рахунок на оплату (PDF)' : 'Переглянути рахунок (PDF)'}</a></p>
<p>${escapeHtml(settings.siteName || 'Signalab')}${settings.phone ? `, ${escapeHtml(settings.phone)}` : ''}</p>`,
      })
  } catch (e) {
    payload.logger.error({ err: e, msg: `Не вдалося надіслати лист для ${order.number}` })
  }

  return NextResponse.json({ ok: true, number: order.number, invoiceUrl })
}
