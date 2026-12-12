import { getPayload } from 'payload'
import config from '@payload-config'
import { cache } from 'react'

export const getPayloadClient = cache(async () => getPayload({ config }))

/** Бойовий домен магазину. Локально (next dev) лишається localhost. */
export const PRODUCTION_URL = 'https://signalab.com.ua'
export const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL || (process.env.NODE_ENV === 'production' ? PRODUCTION_URL : 'http://localhost:3000')

export const getSettings = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 0 })
})
