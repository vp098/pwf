import { APIError, type PayloadRequest } from 'payload'

export const idOf = (value: unknown): unknown =>
  typeof value === 'object' && value ? (value as { id?: unknown }).id : value

/**
 * The multi-tenant plugin restricts relationship fields but not upload fields,
 * so every upload reference is checked against the owning site here.
 */
export const assertOwnMedia = async (req: PayloadRequest, siteId: unknown, values: unknown[]) => {
  const ids = [...new Set(values.map(idOf).filter(Boolean))] as (number | string)[]
  if (!ids.length) return
  const { totalDocs } = await req.payload.count({
    collection: 'media',
    where: { and: [{ id: { in: ids } }, { tenant: { equals: siteId ?? 0 } }] },
    req,
  })
  if (totalDocs !== ids.length) throw new APIError('That file does not belong to this site.', 403)
}
