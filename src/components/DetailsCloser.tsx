'use client'
import { useEffect } from 'react'

/** Закриває відкриті меню (details) по Escape і по кліку поза ними. */
export function DetailsCloser() {
  useEffect(() => {
    const sel = 'details.catalog-menu[open], details.fdrop[open]'
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      document.querySelectorAll<HTMLDetailsElement>(sel).forEach((d) => {
        d.open = false
        d.querySelector('summary')?.focus()
      })
    }
    const onClick = (e: MouseEvent) => {
      document.querySelectorAll<HTMLDetailsElement>(sel).forEach((d) => {
        if (!d.contains(e.target as Node)) d.open = false
      })
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [])
  return null
}
