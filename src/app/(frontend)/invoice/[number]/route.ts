import { getPayloadClient, getSettings } from '@/lib/payload'
import { renderInvoicePdf } from '@/lib/invoicePdf'

export async function GET(req: Request, { params }: { params: Promise<{ number: string }> }) {
  const { number } = await params
  const token = new URL(req.url).searchParams.get('t') ?? ''
  if (!/^SL-\d+$/.test(number) || token.length < 16) return new Response('Not found', { status: 404 })
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'order-requests',
    where: { and: [{ number: { equals: number } }, { accessToken: { equals: token } }] },
    limit: 1,
    depth: 0,
    showHiddenFields: true,
  })
  const order = res.docs[0]
  if (!order) return new Response('Not found', { status: 404 })
  const pdf = await renderInvoicePdf(order, await getSettings())
  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="rakhunok-${number}.pdf"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
