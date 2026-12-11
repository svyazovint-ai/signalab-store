import React from 'react'
import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google'
import './styles.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { DetailsCloser } from '@/components/DetailsCloser'
import { SITE_URL, getSettings } from '@/lib/payload'

// Обраний дизайн: B «Даташит» (рішення власника 09.12.2026). Решта тем лишаються в CSS лише як історія.
const plex = IBM_Plex_Sans({ subsets: ['cyrillic', 'latin'], weight: ['400', '500', '600', '700'], variable: '--font-plex', display: 'swap' })
const plexMono = IBM_Plex_Mono({ subsets: ['cyrillic', 'latin'], weight: ['400', '500'], variable: '--font-plex-mono', display: 'swap' })
const THEME = 'b'

export const viewport: Viewport = { themeColor: '#0b1233' }

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const name = s.siteName || 'Signalab'
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${name} — вимірювальні прилади для ВЧ, оптики та електрики`, template: `%s | ${name}` },
    description: s.tagline || 'Вимірювальні прилади зі складу в Україні: ВЧ-вимірювачі, VNA, OTDR, мультиметри, тепловізори. Підбір інженером, рахунок для ТОВ і ФОП, Нова Пошта.',
    openGraph: { siteName: name, locale: 'uk_UA', type: 'website' },
    // Підтвердження Search Console і Bing Webmaster: лише власні акаунти Signalab (див. docs/zapusk.md).
    verification: {
      ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
      ...(process.env.BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } } : {}),
    },
  }
}

// GA4 лише власний ресурс Signalab (окремий Google-акаунт, не той, що в AllTest чи momm).
const GA_ID = process.env.NEXT_PUBLIC_GA_ID

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings()
  return (
    <html lang="uk" data-theme={THEME} className={`${plex.variable} ${plexMono.variable}`}>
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
            logo: `${SITE_URL}/icon.svg`,
            ...(s.city ? { address: { '@type': 'PostalAddress', addressLocality: s.city, addressCountry: 'UA' } } : {}),
            ...([s.facebook, s.instagram, s.youtube].filter(Boolean).length ? { sameAs: [s.facebook, s.instagram, s.youtube].filter(Boolean) } : {}),
            areaServed: 'UA',
            currenciesAccepted: 'UAH',
            paymentAccepted: 'Cash on delivery, Bank transfer',
          }}
        />
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: s.siteName || 'Signalab',
            url: SITE_URL,
            inLanguage: 'uk-UA',
            potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
          }}
        />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');`}</Script>
          </>
        )}
      </body>
    </html>
  )
}
