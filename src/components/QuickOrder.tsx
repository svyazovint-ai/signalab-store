'use client'
import { useState } from 'react'

/** Швидке замовлення з картки товару: ім’я і телефон, решту менеджер уточнить дзвінком. */
export function QuickOrder({ id, title }: { id: number; title: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle')
  const [number, setNumber] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    setState('sending')
    setErrors({})
    try {
      const r = await fetch('/cart/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          contactName: f.get('name'),
          phone: f.get('phone'),
          website: f.get('website'),
          payment: 'cod',
          comment: `Швидке замовлення з картки товару «${title}». Передзвонити й уточнити доставку.`,
          items: [{ id, qty: 1 }],
          landingPage: location.pathname,
          referrer: document.referrer,
        }),
      })
      const j = await r.json()
      if (r.ok && j.ok) {
        setNumber(j.number ?? '')
        setState('done')
        return
      }
      setErrors(j.errors ?? { form: j.error ?? 'Не вдалося надіслати. Зателефонуйте нам.' })
    } catch {
      setErrors({ form: 'Немає зв’язку. Спробуйте ще раз або зателефонуйте нам.' })
    }
    setState('idle')
  }

  if (state === 'done')
    return (
      <p className="quick-done" role="status">
        <b>Заявку {number} прийнято.</b> Менеджер передзвонить у робочий час, уточнить доставку й оплату.
      </p>
    )

  return (
    <details className="quick">
      <summary className="btn btn-line btn-block">Швидке замовлення</summary>
      <form onSubmit={submit} noValidate>
        <p className="muted">Лише ім’я і телефон. Менеджер передзвонить, уточнить відділення Нової Пошти й оплату. Без реєстрації і передоплати.</p>
        <div className="quick-row">
          <label>
            <span>Ім’я</span>
            <input className="input" name="name" autoComplete="name" required aria-invalid={!!errors.contactName} aria-describedby={errors.contactName ? 'qo-name-err' : undefined} />
            {errors.contactName && <small id="qo-name-err" className="err">{errors.contactName}</small>}
          </label>
          <label>
            <span>Телефон</span>
            <input className="input" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+380" required aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'qo-phone-err' : undefined} />
            {errors.phone && <small id="qo-phone-err" className="err">{errors.phone}</small>}
          </label>
        </div>
        <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        {(errors.form || errors.items) && <p className="err" role="alert">{errors.form || errors.items}</p>}
        <button className="btn btn-line" disabled={state === 'sending'}>{state === 'sending' ? 'Надсилаємо…' : 'Замовити в один крок'}</button>
      </form>
    </details>
  )
}
