import type { Metadata } from 'next'
import RootLayout from './(frontend)/layout'
import NotFound from './(frontend)/not-found'

// Адреса, якої немає взагалі (не /p/… чи /c/…): та сама сторінка 404 українською, з шапкою і підвалом магазину.
export const metadata: Metadata = { title: 'Сторінку не знайдено | Signalab', robots: { index: false } }

export default function GlobalNotFound() {
  return (
    <RootLayout>
      <NotFound />
    </RootLayout>
  )
}
