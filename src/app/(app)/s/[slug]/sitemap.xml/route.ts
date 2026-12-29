import { pagePath } from '@/lib/pages'
import { getPublished } from '@/lib/published'
import { siteUrl } from '@/lib/urls'

export const dynamic = 'force-dynamic'

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const site = await getPublished((await params).slug)
  if (!site) return new Response('Not found', { status: 404 })
  const urls = site.pages.filter((p) => p.visible).map((p) => `<url><loc>${siteUrl(site.slug)}${pagePath(p.key)}</loc></url>`)
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
    { headers: { 'content-type': 'application/xml' } },
  )
}
