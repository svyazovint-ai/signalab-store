'use client'
import { useEffect } from 'react'

/** Нижня панель «Додати в кошик» на телефоні з’являється лише тоді, коли основний блок покупки вже прокручено. */
export function MobileBuyToggle() {
  useEffect(() => {
    const box = document.getElementById('kupyty')
    if (!box || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => {
      document.body.classList.toggle('show-mobile-buy', !e.isIntersecting && e.boundingClientRect.top < 0)
    })
    io.observe(box)
    return () => { io.disconnect(); document.body.classList.remove('show-mobile-buy') }
  }, [])
  return null
}
