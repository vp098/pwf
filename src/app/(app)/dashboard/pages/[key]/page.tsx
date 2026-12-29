import { notFound } from 'next/navigation'
import { PageEditor, type EditorPage } from '@/components/PageEditor'
import { requireSite } from '@/lib/auth'
import { isPageKey, LEGAL_KEYS, OPTIONAL_KEYS } from '@/lib/pages'
import { fileUrl } from '@/lib/uploads'

type Doc = Record<string, any>
const upload = (m: Doc | null | undefined) => (m?.filename ? { id: m.id as number, url: fileUrl(m.filename) } : null)

export default async function EditPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  if (!isPageKey(key)) notFound()
  const { payload, siteId, scoped } = await requireSite()
  const { docs } = await payload.find({
    collection: 'pages',
    where: { and: [{ tenant: { equals: siteId } }, { key: { equals: key } }] },
    depth: 1,
    limit: 1,
    ...scoped,
  })
  const doc = docs[0] as Doc | undefined
  if (!doc) notFound()

  const initial: EditorPage = {
    title: doc.title ?? '',
    navLabel: doc.navLabel ?? '',
    intro: doc.intro ?? '',
    visible: doc.visible !== false,
    image: upload(doc.image),
    sections: (doc.sections ?? []).map((s: Doc) => ({
      uid: s.id,
      heading: s.heading ?? '',
      body: s.body ?? '',
      image: upload(s.image),
      items: (s.items ?? []).map((i: Doc) => ({ uid: i.id, title: i.title ?? '', text: i.text ?? '', image: upload(i.image) })),
    })),
    metaTitle: doc.metaTitle ?? '',
    metaDescription: doc.metaDescription ?? '',
  }

  return (
    <main className="narrow">
      <h1>Edit: {doc.navLabel}</h1>
      {LEGAL_KEYS.includes(key) && (
        <p className="notice">This text is a starting draft, not legal advice. Fill in anything in [brackets] and have a lawyer check it.</p>
      )}
      <PageEditor key={key} pageKey={key} initial={initial} canHide={OPTIONAL_KEYS.includes(key)} />
    </main>
  )
}
