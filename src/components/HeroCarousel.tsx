'use client'
import { useEffect, useRef, useState } from 'react'

/**
 * Карусель банерів: свайп на телефоні (scroll-snap), стрілки й точки, автопрокрутка кожні 7 с.
 * Автопрокрутка зупиняється, коли покупець торкається, наводить мишу чи фокусує банер, і вимкнена при prefers-reduced-motion.
 */
export function HeroCarousel({ count, children, label = 'Пропозиції' }: { count: number; children: React.ReactNode; label?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const paused = useRef(false)

  const go = (n: number) => {
    const el = track.current
    if (!el) return
    const k = (n + count) % count
    el.scrollTo({ left: k * el.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setI(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(() => { if (!paused.current && document.visibilityState === 'visible') go(i + 1) }, 7000)
    return () => window.clearInterval(t)
  })

  const pause = (v: boolean) => () => { paused.current = v }
  return (
    <section className="banner-carousel" aria-roledescription="карусель" aria-label={label}
      onMouseEnter={pause(true)} onMouseLeave={pause(false)} onFocus={pause(true)} onBlur={pause(false)} onTouchStart={pause(true)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1) }}>
      <div className="banner-track" ref={track}>{children}</div>
      {count > 1 && (
        <div className="car-ctrl">
          <button type="button" className="car-arrow" aria-label="Попередній банер" onClick={() => go(i - 1)}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
          <div className="car-dots">
            {Array.from({ length: count }, (_, k) => (
              <button key={k} type="button" aria-label={`Банер ${k + 1} з ${count}`} aria-current={k === i ? 'true' : undefined} onClick={() => go(k)}><span /></button>
            ))}
          </div>
          <button type="button" className="car-arrow" aria-label="Наступний банер" onClick={() => go(i + 1)}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
        </div>
      )}
    </section>
  )
}
