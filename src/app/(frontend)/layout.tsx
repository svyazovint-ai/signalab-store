import React from 'react'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, IBM_Plex_Sans, IBM_Plex_Mono, JetBrains_Mono } from 'next/font/google'
import { cookies } from 'next/headers'
import './styles.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { DetailsCloser } from '@/components/DetailsCloser'
import { SITE_URL, getSettings } from '@/lib/payload'

const geist = Geist({ subsets: ['cyrillic', 'latin'], variable: '--font-geist', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['cyrillic', 'latin'], variable: '--font-geist-mono', display: 'swap' })
// Шрифти варіантів B і C завантажуються лише там, де вони ввімкнені (preload: false).
const plex = IBM_Plex_Sans({ subsets: ['cyrillic', 'latin'], weight: ['400', '500', '600', '700'], variable: '--font-plex', display: 'swap', preload: false })
const plexMono = IBM_Plex_Mono({ subsets: ['cyrillic', 'latin'], weight: ['400', '500'], variable: '--font-plex-mono', display: 'swap', preload: false })
const jet = JetBrains_Mono({ subsets: ['cyrillic', 'latin'], variable: '--font-jet', display: 'swap', preload: false })

/** Варіант дизайну для перегляду: a «Сигнал» (типово), b «Даташит», c «Нічна лабораторія». */
const getTheme = async () => {
  const t = (await cookies()).get('sl-theme')?.value ?? process.env.SIGNALAB_THEME ?? 'a'
  return ['b', 'c'].includes(t) ? t : 'a'
}

export const viewport: Viewport = { themeColor: '#0e1012' }

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const name = s.siteName || 'Signalab'
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${name} — вимірювальні прилади для ВЧ, оптики та електрики`, template: `%s | ${name}` },
    description: s.tagline || 'Вимірювачі потужності ВЧ, VNA, рефлектометри OTDR, підсилювачі й антени. Підбір під задачу, рахунок для ТОВ і ФОП, Нова Пошта.',
    openGraph: { siteName: name, locale: 'uk_UA', type: 'website' },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [s, theme] = await Promise.all([getSettings(), getTheme()])
  return (
    <html lang="uk" data-theme={theme} className={`${geist.variable} ${geistMono.variable} ${theme === 'b' ? `${plex.variable} ${plexMono.variable}` : ''} ${theme === 'c' ? jet.variable : ''}`}>
      <body>
        <a href="#main" className="skip-link">Перейти до вмісту</a>
        <Header />
        <main id="main">{children}</main>
        <DetailsCloser />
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
