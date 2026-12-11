'use client'
import { useEffect, useState } from 'react'
import { CART_EVENT, readCart } from './AddToCart'

/** Лічильник товарів у кошику в шапці. */
export function CartCount() {
  const [n, setN] = useState(0)
  useEffect(() => {
    const sync = () => setN(readCart().reduce((s, l) => s + l.qty, 0))
    sync()
    window.addEventListener(CART_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CART_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return n > 0 ? <span className="cart-n">{n}</span> : null
}
