import type { Payload } from 'payload'
import { isFontKey, isHexColor, type FontKey } from './brand'
import { LEGAL_KEYS, PAGE_KEYS, type PageKey } from './pages'
import { isTemplateKey, type TemplateKey } from './templates'
import { fileUrl } from './uploads'

export type SnapshotPage = {
  key: PageKey
  title: string
  navLabel: string
  visible: boolean
  intro: string
  image: string | null
  sections: {
    heading: string
    body: string
    image: string | null
    items: { title: string; text: string; image: string | null }[]
  }[]
  metaTitle: string
  metaDescription: string
}

export type Snapshot = {
  name: string
  slug: string
  tagline: string
  contactEmail: string
  phone: string
  address: string
  template: TemplateKey
  logo: string | null
  colors: { primary: string; accent: string; background: string; text: string }
  headingFont: FontKey
  bodyFont: FontKey
  headingFontUrl: string | null
  bodyFontUrl: string | null
  pages: SnapshotPage[]
}

type Doc = Record<string, any>

const url = (media: unknown): string | null => {
  const filename = (media as Doc | null)?.filename
  return typeof filename === 'string' ? fileUrl(filename) : null
}
const str = (v: unknown): string => (typeof v === 'string' ? v : '')
const color = (v: unknown, fallback: string): string => (isHexColor(v) ? v : fallback)

/** The site as visitors would see it right now. Callers must have checked access to `siteId`. */
export const buildSnapshot = async (payload: Payload, siteId: number | string): Promise<Snapshot> => {
  const site = (await payload.findByID({ collection: 'sites', id: siteId, depth: 1 })) as Doc
  const { docs } = await payload.find({
    collection: 'pages',
    where: { tenant: { equals: siteId } },
    depth: 1,
    pagination: false,
  })
  const byKey = new Map((docs as Doc[]).map((d) => [d.key, d]))

  return {
    name: site.name,
    slug: site.slug,
    tagline: str(site.tagline),
    contactEmail: str(site.contactEmail),
    phone: str(site.phone),
    address: str(site.address),
    template: isTemplateKey(site.template) ? site.template : 'minimal',
    logo: url(site.logo),
    colors: {
      primary: color(site.primaryColor, '#1a4d8f'),
      accent: color(site.accentColor, '#e8a317'),
      background: color(site.backgroundColor, '#ffffff'),
      text: color(site.textColor, '#1c2430'),
    },
    headingFont: isFontKey(site.headingFont) ? site.headingFont : 'system',
    bodyFont: isFontKey(site.bodyFont) ? site.bodyFont : 'system',
    headingFontUrl: url(site.headingFontFile),
    bodyFontUrl: url(site.bodyFontFile),
    pages: PAGE_KEYS.flatMap((key) => {
      const p = byKey.get(key)
      if (!p) return []
      return [
        {
          key,
          title: str(p.title),
          navLabel: str(p.navLabel),
          visible: p.visible !== false,
          intro: str(p.intro),
          image: url(p.image),
          sections: ((p.sections ?? []) as Doc[]).map((s) => ({
            heading: str(s.heading),
            body: str(s.body),
            image: url(s.image),
            items: ((s.items ?? []) as Doc[]).map((i) => ({
              title: str(i.title),
              text: str(i.text),
              image: url(i.image),
            })),
          })),
          metaTitle: str(p.metaTitle),
          metaDescription: str(p.metaDescription),
        },
      ]
    }),
  }
}

/** Reasons the site cannot go live yet. */
export const publishBlockers = (snapshot: Snapshot, legalReviewed: boolean): string[] => {
  const blockers: string[] = []
  if (!snapshot.contactEmail) blockers.push('Add a contact email under Business details.')
  for (const page of snapshot.pages.filter((p) => LEGAL_KEYS.includes(p.key))) {
    const text = [page.intro, ...page.sections.flatMap((s) => [s.heading, s.body, ...s.items.map((i) => i.text)])]
    if (text.some((t) => /\[[^\]]+\]/.test(t)))
      blockers.push(`Fill in the [bracketed] blanks on the ${page.title} page.`)
  }
  if (!legalReviewed) blockers.push('Confirm that a lawyer has reviewed the legal pages.')
  return blockers
}
