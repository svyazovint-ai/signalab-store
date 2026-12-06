'use client'
import { useEffect, useMemo, useState } from 'react'
import { readCart, writeCart, type CartLine } from './AddToCart'

type P = { id: number; title: string; slug: string; price: number | null; availability: string }
const fmt = (n: number) => `${new Intl.NumberFormat('uk-UA').format(n)} ₴`
const field: React.CSSProperties = { height: 48, border: '1px solid var(--line-2)', borderRadius: 10, padding: '0 14px', font: 'inherit', fontWeight: 400, background: '#fff' }
const lbl: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, fontWeight: 500 }
const grid: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 14 }
const box: React.CSSProperties = { padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }

export function CartForm() {
  const [lines, setLines] = useState<CartLine[]>([])
  const [products, setProducts] = useState<P[]>([])
  const [loaded, setLoaded] = useState(false)
  const [org, setOrg] = useState(false)
  const [payment, setPayment] = useState<'cod' | 'invoice'>('cod')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const l = readCart()
    setLines(l)
    if (!l.length) return setLoaded(true)
    fetch(`/cart/products?ids=${l.map((x) => x.id).join(',')}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .finally(() => setLoaded(true))
  }, [])

  const rows = useMemo(
    () => lines.map((l) => ({ ...l, p: products.find((p) => p.id === l.id) })).filter((r) => r.p),
    [lines, products],
  )
  const total = rows.reduce((s, r) => s + (r.p!.price ?? 0) * r.qty, 0)

  const update = (id: number, qty: number) => {
    const next = qty > 0 ? lines.map((l) => (l.id === id ? { ...l, qty } : l)) : lines.filter((l) => l.id !== id)
    setLines(next)
    writeCart(next)
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setSending(true)
    setErrors({})
    try {
      const res = await fetch('/cart/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...Object.fromEntries(f.entries()),
          buyerType: org ? 'organization' : 'person',
          payment,
          items: rows.map((r) => ({ id: r.id, qty: r.qty })),
          landingPage: sessionStorage.getItem('landing') ?? '',
          referrer: document.referrer,
        }),
      })
      const d = await res.json()
      if (!res.ok) {
        setErrors(d.errors ?? { form: d.error ?? 'Не вдалося надіслати. Зателефонуйте нам.' })
        return
      }
      writeCart([])
      const q = new URLSearchParams({ n: d.number ?? '', inv: d.invoiceUrl ?? '' })
      window.location.href = `/cart/done?${q}`
    } catch {
      setErrors({ form: 'Немає звʼязку. Спробуйте ще раз.' })
    } finally {
      setSending(false)
    }
  }

  const err = (k: string) => errors[k] && <span role="alert" style={{ color: '#b42318', fontSize: 13, fontWeight: 400 }}>{errors[k]}</span>
  const choice = (on: boolean): React.CSSProperties => ({
    minHeight: 52, borderRadius: 10, font: 'inherit', fontWeight: 600, cursor: 'pointer', color: 'var(--ink)',
    border: on ? '2px solid var(--accent)' : '1px solid var(--line-2)', background: on ? 'var(--accent-soft)' : '#fff',
  })

  if (loaded && !rows.length)
    return (
      <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
        <b style={{ fontSize: 18 }}>Кошик порожній</b>
        <a href="/catalog" className="btn btn-dark">Перейти в каталог</a>
      </div>
    )

  return (
    <form onSubmit={submit} className="layout-side" noValidate>
      <div className="main" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="card" style={box}>
          <h2 style={{ fontSize: 20 }}>1. Хто купує</h2>
          <div role="group" aria-label="Тип покупця" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            <button type="button" aria-pressed={!org} style={choice(!org)} onClick={() => { setOrg(false); setPayment('cod') }}>Фізична особа</button>
            <button type="button" aria-pressed={org} style={choice(org)} onClick={() => { setOrg(true); setPayment('invoice') }}>Організація або ФОП</button>
          </div>
          {org && (
            <div style={grid}>
              <label style={lbl}>ЄДРПОУ або ІПН<input name="edrpou" inputMode="numeric" placeholder="8 або 10 цифр" style={field} />{err('edrpou')}</label>
              <label style={lbl}>Назва організації<input name="organizationName" style={field} /></label>
            </div>
          )}
          <div style={grid}>
            <label style={lbl}>Прізвище та імʼя<input name="contactName" autoComplete="name" required style={field} />{err('contactName')}</label>
            <label style={lbl}>Телефон<input name="phone" type="tel" placeholder="+380" autoComplete="tel" required style={field} />{err('phone')}</label>
            <label style={lbl}>Email{payment === 'invoice' ? ' для рахунку' : ''}<input name="email" type="email" autoComplete="email" style={field} />{err('email')}</label>
          </div>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1 }} />
        </section>
        <section className="card" style={box}>
          <h2 style={{ fontSize: 20 }}>2. Доставка Новою Поштою</h2>
          <div style={grid}>
            <label style={lbl}>Місто<input name="city" style={field} /></label>
            <label style={lbl}>Відділення або поштомат<input name="warehouse" placeholder="Номер або адреса" style={field} /></label>
          </div>
        </section>
        <section className="card" style={box}>
          <h2 style={{ fontSize: 20 }}>3. Оплата</h2>
          {(['cod', 'invoice'] as const).map((v) => (
            <label key={v} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '14px 16px', border: '1px solid var(--line-2)', borderRadius: 10 }}>
              <input type="radio" name="payment-ui" checked={payment === v} onChange={() => setPayment(v)} style={{ width: 18, height: 18, marginTop: 3, accentColor: 'var(--accent)' }} />
              <span>
                <b>{v === 'cod' ? 'Накладений платіж' : org ? 'Безготівковий рахунок з ПДВ' : 'Оплата на рахунок (IBAN)'}</b><br />
                <span style={{ color: 'var(--muted)' }}>{v === 'cod' ? 'Оплата при отриманні у відділенні' : 'PDF-рахунок прийде на email одразу після заявки'}</span>
              </span>
            </label>
          ))}
          <label style={lbl}>Коментар до заявки<textarea name="comment" rows={3} style={{ ...field, height: 'auto', padding: '12px 14px', resize: 'vertical' }} /></label>
        </section>
      </div>
      <aside className="card side" style={{ ...box, maxWidth: 420, flexBasis: 340 }}>
        <h2 style={{ fontSize: 20 }}>Ваш кошик</h2>
        {!loaded && <p>Завантаження…</p>}
        {rows.map((r) => (
          <div key={r.id} style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingBottom: 14, borderBottom: '1px solid var(--soft)' }}>
            <a href={`/p/${r.p!.slug}`} style={{ fontWeight: 600, lineHeight: 1.3 }}>{r.p!.title}</a>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button type="button" aria-label="Менше" onClick={() => update(r.id, r.qty - 1)} className="btn card" style={{ minHeight: 44, width: 44, padding: 0 }}>−</button>
                <span className="mono" aria-live="polite">{r.qty}</span>
                <button type="button" aria-label="Більше" onClick={() => update(r.id, r.qty + 1)} className="btn card" style={{ minHeight: 44, width: 44, padding: 0 }}>+</button>
              </span>
              <b>{r.p!.price ? fmt(r.p!.price * r.qty) : 'Ціну уточнимо'}</b>
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-2)', fontSize: 15 }}><span>Доставка</span><span>за тарифами Нової Пошти</span></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}><b>Разом</b><b style={{ fontSize: 28 }}>{fmt(total)}</b></div>
        {err('items')}{err('form')}
        <button type="submit" className="btn btn-accent" disabled={sending || !rows.length} style={{ minHeight: 54 }}>
          {sending ? 'Надсилаємо…' : payment === 'invoice' ? 'Надіслати заявку і отримати рахунок' : 'Надіслати заявку'}
        </button>
        <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>Онлайн-оплати немає. Після заявки менеджер підтвердить наявність і термін відправки.</p>
      </aside>
    </form>
  )
}
