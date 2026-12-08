import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/payload'

/** Пошуковим і ШІ-ботам відкрито весь каталог; закриті лише службові сторінки. */
export default function robots(): MetadataRoute.Robots {
  const disallow = ['/admin', '/api/', '/cart', '/invoice/', '/search']
  return {
    rules: [
      { userAgent: '*', allow: ['/', '/api/media/'], disallow },
      { userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'], allow: ['/', '/api/media/'], disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
