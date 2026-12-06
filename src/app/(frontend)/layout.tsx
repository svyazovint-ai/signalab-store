import React from 'react'
import type { Metadata } from 'next'
import { Onest, IBM_Plex_Mono } from 'next/font/google'
import './styles.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { SITE_URL, getSettings } from '@/lib/payload'

const onest = Onest({ subsets: ['cyrillic', 'latin'], variable: '--font-onest', display: 'swap' })
const plexMono = IBM_Plex_Mono({ subsets: ['cyrillic', 'latin'], weight: ['400', '500'], variable: '--font-plex-mono', display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const name = s.siteName || 'Signalab'
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${name} — вимірювальні прилади для ВЧ, оптики та електрики`, template: `%s | ${name}` },
    description: s.tagline || 'Вимірювачі потужності ВЧ, VNA, рефлектометри OTDR, підсилювачі й антени. Підбір під задачу, рахунок з ПДВ, Нова Пошта.',
    openGraph: { siteName: name, locale: 'uk_UA', type: 'website' },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings()
  return (
    <html lang="uk" className={`${onest.variable} ${plexMono.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Store',
            name: s.siteName || 'Signalab',
            url: SITE_URL,
            ...(s.phone ? { telephone: s.phone } : {}),
            ...(s.email ? { email: s.email } : {}),
            areaServed: 'UA',
            currenciesAccepted: 'UAH',
            paymentAccepted: 'Cash on delivery, Bank transfer',
          }}
        />
      </body>
    </html>
  )
}
