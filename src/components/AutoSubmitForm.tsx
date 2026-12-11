'use client'
import type { FormHTMLAttributes } from 'react'

/** Форма фільтрів: поля з data-auto надсилають форму одразу після зміни. Без JS працює кнопка «Показати». */
export function AutoSubmitForm(props: FormHTMLAttributes<HTMLFormElement>) {
  return (
    <form
      {...props}
      onChange={(e) => {
        const t = e.target as HTMLElement
        if (t.dataset.auto !== undefined) e.currentTarget.requestSubmit()
      }}
    />
  )
}
