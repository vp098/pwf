import { notFound } from 'next/navigation'
import { SiteView } from '@/components/SiteView'
import { requireSite } from '@/lib/auth'
import { buildSnapshot } from '@/lib/snapshot'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Preview', robots: { index: false } }

export default async function Preview({ params }: { params: Promise<{ page?: string[] }> }) {
  const segments = (await params).page ?? []
  const { payload, siteId } = await requireSite()
  const site = await buildSnapshot(payload, siteId)
  const page = site.pages.find((p) => p.key === (segments[0] ?? 'home') && p.visible)
  if (!page || segments.length > 1) notFound()
  return (
    <>
      <div className="preview-bar">Preview of your unpublished changes. <a href="/dashboard">Back to the editor</a></div>
      <SiteView site={site} page={page} base="/preview" preview />
    </>
  )
}
