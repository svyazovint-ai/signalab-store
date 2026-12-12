import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { uk } from '@payloadcms/translations/languages/uk'
import { ru } from '@payloadcms/translations/languages/ru'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Brands } from './collections/Brands'
import { Authors } from './collections/Authors'
import { Categories } from './collections/Categories'
import { Products } from './collections/Products'
import { Articles } from './collections/Articles'
import { Pages } from './collections/Pages'
import { FilterLandings } from './collections/FilterLandings'
import { OrderRequests } from './collections/OrderRequests'
import { SyncRuns } from './collections/SyncRuns'
import { SiteSettings } from './globals/SiteSettings'
import { isAdmin } from './access'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || (process.env.NODE_ENV === 'production' ? 'https://signalab.com.ua' : 'http://localhost:3000')

const urlFor: Record<string, (slug: string) => string> = {
  products: (s) => `/p/${s}`,
  categories: (s) => `/c/${s}`,
  articles: (s) => `/guides/${s}`,
  pages: (s) => `/${s}`,
}

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Signalab' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  i18n: { supportedLanguages: { uk, ru, en }, fallbackLanguage: 'uk' },
  // Зараз лише українська; нова мова додається сюди без зміни схеми.
  localization: {
    locales: [{ label: 'Українська', code: 'uk' }],
    defaultLocale: 'uk',
    fallback: true,
  },
  collections: [Products, Categories, Brands, FilterLandings, Articles, Authors, Pages, Media, OrderRequests, Users, SyncRuns],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['products', 'categories', 'articles', 'pages', 'filter-landings'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => (doc?.title ? `${doc.title} — купити в Signalab` : 'Signalab'),
      generateDescription: ({ doc }) => doc?.shortAnswer || doc?.intro || '',
      generateURL: ({ doc, collectionSlug }) =>
        doc?.slug && collectionSlug && urlFor[collectionSlug] ? `${serverURL}${urlFor[collectionSlug](doc.slug)}` : serverURL,
    }),
    redirectsPlugin({
      collections: ['products', 'categories', 'articles', 'pages'],
      overrides: {
        labels: { singular: 'Редирект', plural: 'Редиректи' },
        admin: { group: 'Налаштування' },
        access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
      },
      redirectTypes: ['301', '302'],
    }),
  ],
  upload: { limits: { fileSize: 25_000_000 } },
  graphQL: { disable: true },
  // Лише персонал бачить внутрішні API-ендпоінти адмінки.
  cors: [serverURL],
  csrf: [serverURL],
})

