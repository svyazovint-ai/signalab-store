import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * 1. www.signalab.com.ua → signalab.com.ua (301), щоб у Google була одна версія сайту.
 * 2. Тестовий стенд: якщо задано STAGING_PASSWORD, увесь сайт закритий паролем (Basic Auth)
 *    і віддає X-Robots-Tag: noindex, щоб Google не проіндексував демо-дані та дублі.
 *    На бойовому сервері STAGING_PASSWORD не задаємо.
 */
export function proxy(request: NextRequest) {
  const host = request.headers.get('host') ?? ''
  if (host.startsWith('www.')) {
    const url = request.nextUrl.clone()
    url.host = host.slice(4)
    url.port = ''
    return NextResponse.redirect(url, 301)
  }

  const password = process.env.STAGING_PASSWORD
  if (!password) return NextResponse.next()
  // Внутрішня синхронізація з таблицею товарів має власний ключ доступу.
  if (request.nextUrl.pathname === '/sync/price-sheet') return NextResponse.next()

  const auth = request.headers.get('authorization') ?? ''
  const [scheme, encoded] = auth.split(' ')
  let ok = false
  try {
    ok = scheme === 'Basic' && Boolean(encoded) && atob(encoded).split(':').slice(1).join(':') === password
  } catch {
    ok = false
  }
  if (!ok) {
    return new NextResponse('Тестова версія. Доступ за паролем.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Signalab staging", charset="UTF-8"', 'X-Robots-Tag': 'noindex, nofollow' },
    })
  }
  const res = NextResponse.next()
  res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
