import { getPublished } from '@/lib/published'
import { siteUrl } from '@/lib/urls'

export const dynamic = 'force-dynamic'

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const site = await getPublished((await params).slug)
  if (!site) return new Response('Not found', { status: 404 })
  return new Response(`User-agent: *\nAllow: /\nSitemap: ${siteUrl(site.slug)}/sitemap.xml\n`, {
    headers: { 'content-type': 'text/plain' },
  })
}
