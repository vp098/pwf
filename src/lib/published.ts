import { headers } from 'next/headers'
import { cache } from 'react'
import { db } from './auth'
import type { Snapshot } from './snapshot'

/** Only the published snapshot ever reaches visitors. */
export const getPublished = cache(async (slug: string): Promise<Snapshot | null> => {
  const payload = await db()
  const { docs } = await payload.find({ collection: 'sites', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
  return ((docs[0]?.published as unknown) as Snapshot) ?? null
})

/** Prefix for links inside a site: none on its own subdomain. */
export const siteBase = async (slug: string): Promise<string> =>
  (await headers()).get('x-pwf-subdomain') === slug ? '' : `/s/${slug}`
