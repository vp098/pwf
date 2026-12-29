import config from '@payload-config'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'

export const db = () => getPayload({ config })

/**
 * The signed-in business user and their site. Every dashboard read and write goes
 * through `scoped`, so Payload's access rules apply to it.
 */
export const requireSite = cache(async () => {
  const payload = await db()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) redirect('/login')

  const membership = (user as { tenants?: { tenant: number | { id: number } }[] }).tenants?.[0]?.tenant
  if (!membership) redirect('/no-site')
  const siteId = typeof membership === 'object' ? membership.id : membership
  const scoped = { overrideAccess: false as const, user }
  const site = await payload.findByID({ collection: 'sites', id: siteId, depth: 1, ...scoped })

  return { payload, user, site, siteId, scoped }
})
