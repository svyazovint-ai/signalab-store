'use client'
import { useEffect, useState } from 'react'

export const CART_KEY = 'signalab-cart'
export const CART_EVENT = 'signalab-cart'
export type CartLine = { id: number; qty: number }

export const readCart = (): CartLine[] => {
  try {
    const v = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((l) => Number.isInteger(l?.id) && l.qty > 0) : []
  } catch {
    return []
  }
}

export const writeCart = (lines: CartLine[]) => {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(lines))
    window.dispatchEvent(new Event(CART_EVENT))
  } catch {
    /* приватний режим: кошик живе до перезавантаження */
  }
}

const addLine = (id: number, qty: number) => {
  const lines = readCart()
  const line = lines.find((l) => l.id === id)
  if (line) line.qty += qty
  else lines.push({ id, qty })
  writeCart(lines)
}

/** Чи є товар у кошику. Синхронізує всі кнопки сторінки: блок покупки, нижню панель, аксесуари. */
const useInCart = (id: number) => {
  const [inCart, setInCart] = useState(false)
  useEffect(() => {
    const sync = () => setInCart(readCart().some((l) => l.id === id))
    sync()
    window.addEventListener(CART_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => { window.removeEventListener(CART_EVENT, sync); window.removeEventListener('storage', sync) }
  }, [id])
  return inCart
}

/** Повний блок для сторінки товару: кількість, «Додати в кошик», «Отримати рахунок». */
export function AddToCart({ id, disabled }: { id: number; disabled?: boolean }) {
  const [qty, setQty] = useState(1)
  const added = useInCart(id)
  return (
    <div className="buy-actions">
      <div className="qty" aria-label="Кількість">
        <button type="button" aria-label="Менше" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
        <span aria-live="polite">{qty}</span>
        <button type="button" aria-label="Більше" onClick={() => setQty((q) => q + 1)}>+</button>
      </div>
      {added ? (
        <a href="/cart" className="btn btn-ink">Оформити заявку →</a>
      ) : (
        <button type="button" className="btn btn-signal" disabled={disabled} onClick={() => addLine(id, qty)}>
          Додати в кошик
        </button>
      )}
      <a href="/cart?rakhunok=1" className="btn btn-line" onClick={() => { if (!added) addLine(id, qty) }}>Отримати рахунок</a>
    </div>
  )
}

/** Компактна кнопка для таблиці товарів і нижньої панелі на телефоні. */
export function AddToCartButton({ id, disabled, className = 'btn btn-ink btn-sm', label = 'Додати в кошик' }: { id: number; disabled?: boolean; className?: string; label?: string }) {
  const added = useInCart(id)
  if (added) return <a href="/cart" className={className}>У кошику ✓</a>
  return (
    <button type="button" className={className} disabled={disabled} onClick={() => addLine(id, 1)}>
      {label}
    </button>
  )
}
