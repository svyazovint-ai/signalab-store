'use client'
import { useEffect, useMemo, useState } from 'react'
import { readCart, writeCart, type CartLine } from './AddToCart'

type P = { id: number; title: string; slug: string; price: number | null; availability: string }
const fmt = (n: number) => `${new Intl.NumberFormat('uk-UA').format(n)} ₴`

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
    if (new URLSearchParams(window.location.search).get('rakhunok') === '1') { setOrg(true); setPayment('invoice') }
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
      setErrors({ form: 'Немає зв’язку. Спробуйте ще раз.' })
    } finally {
      setSending(false)
    }
  }

  const err = (k: string) => errors[k] && <span role="alert" className="err">{errors[k]}</span>
  const count = rows.reduce((n, r) => n + r.qty, 0)

  if (loaded && !rows.length)
    return (
      <div className="form-card empty-cart">
        <b>Кошик порожній</b>
        <p className="muted">Додайте прилади з каталогу, і тут з’явиться коротка форма заявки і рахунок на оплату.</p>
        <a href="/catalog" className="btn btn-ink">Перейти в каталог</a>
      </div>
    )

  return (
    <form onSubmit={submit} className="layout-side" noValidate>
      <details className="cart-mini">
        <summary>
          <span>{count} шт у заявці</span>
          <b className="mono">{fmt(total)}</b>
        </summary>
        <ul>
          {rows.map((r) => <li key={r.id}><span>{r.p!.title}</span><span className="mono">{r.qty} × {r.p!.price ? fmt(r.p!.price) : 'ціну уточнимо'}</span></li>)}
        </ul>
      </details>
      <div className="form-steps">
        <section className="form-card">
          <h2><span className="k">01</span>Хто купує</h2>
          <div className="seg" role="group" aria-label="Тип покупця">
            <button type="button" aria-pressed={!org} onClick={() => { setOrg(false); setPayment('cod') }}>Фізична особа</button>
            <button type="button" aria-pressed={org} onClick={() => { setOrg(true); setPayment('invoice') }}>ТОВ або ФОП</button>
          </div>
          {org && (
            <div className="fgrid">
              <label className="field">
                <span>ЄДРПОУ або ІПН <span className="req">обов’язково</span></span>
                <input className="input" name="edrpou" inputMode="numeric" placeholder="8 або 10 цифр" />
                <span className="hint">Впишемо в рахунок і видаткову накладну</span>
                {err('edrpou')}
              </label>
              <label className="field">
                <span>Назва організації <span className="req">необов’язково</span></span>
                <input className="input" name="organizationName" placeholder="ТОВ «...» або ФОП Прізвище" />
              </label>
            </div>
          )}
          <div className="fgrid">
            <label className="field">
              <span>Прізвище та ім’я <span className="req">обов’язково</span></span>
              <input className="input" name="contactName" autoComplete="name" required />
              {err('contactName')}
            </label>
            <label className="field">
              <span>Телефон <span className="req">обов’язково</span></span>
              <input className="input" name="phone" type="tel" placeholder="+380" autoComplete="tel" required />
              <span className="hint">Лише щоб підтвердити наявність і термін. Без розсилок.</span>
              {err('phone')}
            </label>
            <label className="field">
              <span>Email <span className="req">{payment === 'invoice' ? 'для рахунку' : 'необов’язково'}</span></span>
              <input className="input" name="email" type="email" autoComplete="email" />
              {payment === 'invoice' && <span className="hint">Сюди одразу прийде PDF-рахунок</span>}
              {err('email')}
            </label>
          </div>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        </section>

        <section className="form-card">
          <h2><span className="k">02</span>Доставка Новою Поштою</h2>
          <div className="fgrid">
            <label className="field">
              <span>Місто <span className="req">необов’язково</span></span>
              <input className="input" name="city" placeholder="Почніть вводити назву" autoComplete="address-level2" />
            </label>
            <label className="field">
              <span>Відділення або поштомат <span className="req">необов’язково</span></span>
              <input className="input" name="warehouse" placeholder="Номер або адреса" />
            </label>
          </div>
          <p className="hint-line">Не знаєте відділення? Залиште порожнім, уточнимо при дзвінку.</p>
        </section>

        <section className="form-card">
          <h2><span className="k">03</span>Оплата</h2>
          {(['cod', 'invoice'] as const).map((v) => (
            <label key={v} className="radio-card">
              <input type="radio" name="payment-ui" checked={payment === v} onChange={() => setPayment(v)} />
              <span>
                <b>{v === 'cod' ? 'Післяплата при отриманні' : org ? 'Безготівковий рахунок' : 'Оплата на рахунок (IBAN)'}</b>
                <span className="muted">{v === 'cod' ? 'Оплачуєте у відділенні Нової Пошти після огляду' : 'PDF-рахунок приходить на email одразу після заявки'}</span>
              </span>
            </label>
          ))}
          <label className="field">
            <span>Коментар <span className="req">необов’язково</span></span>
            <textarea className="input" name="comment" rows={3} placeholder="Наприклад: потрібен до п’ятниці, або з яким обладнанням буде працювати" />
          </label>
        </section>
      </div>

      <aside className="form-card sticky-side order-summary">
        <h2>Ваше замовлення <span className="k">{count} шт</span></h2>
        {!loaded && <p className="muted">Завантаження…</p>}
        <div className="sum-lines">
          {rows.map((r) => (
            <div key={r.id} className="sum-line">
              <a href={`/p/${r.p!.slug}`}>{r.p!.title}</a>
              <div className="sum-row">
                <span className="qty">
                  <button type="button" aria-label="Менше" onClick={() => update(r.id, r.qty - 1)}>−</button>
                  <span aria-live="polite">{r.qty}</span>
                  <button type="button" aria-label="Більше" onClick={() => update(r.id, r.qty + 1)}>+</button>
                </span>
                <b className="mono">{r.p!.price ? fmt(r.p!.price * r.qty) : 'Ціну уточнимо'}</b>
              </div>
            </div>
          ))}
        </div>
        <dl className="sum-facts">
          <dt>Доставка</dt><dd>за тарифами Нової Пошти</dd>
          <dt>Разом</dt><dd className="price">{fmt(total)}</dd>
        </dl>
        {err('items')}{err('form')}
        <button type="submit" className="btn btn-signal btn-block" disabled={sending || !rows.length}>
          {sending ? 'Надсилаємо…' : payment === 'invoice' ? 'Надіслати заявку і отримати рахунок' : 'Надіслати заявку'}
        </button>
        <p className="muted small">Оплата при отриманні або на рахунок, без передоплати карткою. Менеджер підтвердить наявність і термін у робочий час.</p>
      </aside>
    </form>
  )
}
