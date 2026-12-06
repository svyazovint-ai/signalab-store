'use client'
import { useState } from 'react'

export type CartLine = { id: number; qty: number }
export const CART_KEY = 'signalab-cart'

export const readCart = (): CartLine[] => {
  try {
    const raw = localStorage.getItem(CART_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((l) => Number.isInteger(l?.id) && l.qty > 0) : []
  } catch {
    return []
  }
}

export const writeCart = (lines: CartLine[]) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(lines))
  } catch {
    /* приватний режим: кошик живе до перезавантаження */
  }
}

export function AddToCart({ id, disabled }: { id: number; disabled?: boolean }) {
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const add = () => {
    const lines = readCart()
    const line = lines.find((l) => l.id === id)
    if (line) line.qty += qty
    else lines.push({ id, qty })
    writeCart(lines)
    setAdded(true)
  }
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
        К-сть
        <input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
          style={{ width: 70, height: 48, border: '1px solid var(--line-2)', borderRadius: 10, padding: '0 10px', font: 'inherit' }} />
      </label>
      <button type="button" className="btn btn-accent" style={{ flex: '1 1 180px' }} onClick={add} disabled={disabled}>
        {added ? 'Додано в кошик' : 'Додати в кошик'}
      </button>
      <a href="/cart" className="btn btn-line" style={{ flex: '1 1 180px' }}>{added ? 'Оформити заявку' : 'Отримати рахунок PDF'}</a>
    </div>
  )
}
