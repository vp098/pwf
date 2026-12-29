import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteView } from '@/components/SiteView'
import { pagePath } from '@/lib/pages'
import { getPublished, siteBase } from '@/lib/published'
import { siteUrl } from '@/lib/urls'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string; page?: string[] }> }

const load = async ({ params }: Props) => {
  const { slug, page: segments = [] } = await params
  const site = await getPublished(slug)
  const page = site?.pages.find((p) => p.key === (segments[0] ?? 'home') && p.visible)
  // "/home" would duplicate "/".
  if (!site || !page || segments.length > 1 || segments[0] === 'home') notFound()
  return { site, page, slug }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { site, page } = await load(props)
  const title = page.metaTitle || (page.key === 'home' ? site.name : `${page.title} | ${site.name}`)
  const description = page.metaDescription || page.intro
  const url = siteUrl(site.slug) + pagePath(page.key)
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: site.name, type: 'website' },
  }
}

export default async function PublicPage(props: Props) {
  const { site, page, slug } = await load(props)
  return <SiteView site={site} page={page} base={await siteBase(slug)} />
}
