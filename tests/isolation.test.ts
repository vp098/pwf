// Needs DATABASE_URL pointing at a migrated, disposable database.
import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'
import { csvCell } from '../src/lib/csv'
import { createAccount } from '../src/lib/sites'
import { buildSnapshot, publishBlockers } from '../src/lib/snapshot'
import config from '../src/payload.config'

const run = Date.now().toString(36)
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

let payload: Payload
let a: Awaited<ReturnType<typeof account>>
let b: Awaited<ReturnType<typeof account>>

const account = async (name: string) => {
  const { site, user } = await createAccount(payload, {
    email: `${name}-${run}@example.com`, password: 'correct-horse-battery',
    business: `${name} Ltd`, address: `${name}-${run}`, template: 'industrial',
  })
  const full = await payload.findByID({ collection: 'users', id: user.id })
  const as = { overrideAccess: false as const, user: { ...full, collection: 'users' as const } }
  const page = (await payload.find({ collection: 'pages', where: { and: [{ tenant: { equals: site.id } }, { key: { equals: 'home' } }] } })).docs[0]
  const media = await payload.create({
    collection: 'media', data: { tenant: site.id }, ...as,
    file: { data: png, mimetype: 'image/png', name: 'logo.png', size: png.length },
  })
  const enquiry = await payload.create({
    collection: 'enquiries',
    data: { tenant: site.id, name: 'Visitor', email: 'v@example.com', message: 'Hello', status: 'new' },
  })
  return { site, user, as, page, media, enquiry }
}

beforeAll(async () => {
  payload = await getPayload({ config })
  a = await account('alpha')
  b = await account('bravo')
})

describe('a business only reaches its own data', () => {
  it('lists only its own records', async () => {
    for (const collection of ['pages', 'media', 'enquiries'] as const) {
      const { docs } = await payload.find({ collection, pagination: false, depth: 0, ...b.as })
      expect(docs.length).toBeGreaterThan(0)
      expect(docs.every((d) => d.tenant === b.site.id)).toBe(true)
    }
    const sites = await payload.find({ collection: 'sites', ...b.as })
    expect(sites.docs.map((s) => s.id)).toEqual([b.site.id])
    const users = await payload.find({ collection: 'users', ...b.as })
    expect(users.docs.map((u) => u.id)).toEqual([b.user.id])
  })

  it("cannot read or change another site's records", async () => {
    await expect(payload.findByID({ collection: 'pages', id: a.page.id, ...b.as })).rejects.toThrow()
    await expect(payload.update({ collection: 'pages', id: a.page.id, data: { title: 'x' }, ...b.as })).rejects.toThrow()
    await expect(payload.update({ collection: 'sites', id: a.site.id, data: { name: 'x' }, ...b.as })).rejects.toThrow()
    await expect(payload.update({ collection: 'enquiries', id: a.enquiry.id, data: { notes: 'x' }, ...b.as })).rejects.toThrow()
    await expect(payload.delete({ collection: 'media', id: a.media.id, ...b.as })).rejects.toThrow()
  })

  it("cannot use another site's uploads or move records there", async () => {
    await expect(payload.update({ collection: 'pages', id: b.page.id, data: { image: a.media.id }, ...b.as })).rejects.toThrow()
    await expect(payload.update({ collection: 'sites', id: b.site.id, data: { logo: a.media.id }, ...b.as })).rejects.toThrow()
    await expect(payload.update({ collection: 'pages', id: b.page.id, data: { tenant: a.site.id }, ...b.as })).rejects.toThrow()
    const nested = [{ heading: 'h', items: [{ title: 't', image: a.media.id }] }]
    await expect(payload.update({ collection: 'pages', id: b.page.id, data: { sections: nested }, ...b.as })).rejects.toThrow()
    await payload.update({ collection: 'sites', id: b.site.id, data: { logo: b.media.id }, ...b.as })
    await payload.update({ collection: 'pages', id: b.page.id, data: { image: b.media.id }, ...b.as })
  })

  it('cannot grant itself rights or write the published site directly', async () => {
    await payload.update({
      collection: 'users', id: b.user.id, ...b.as,
      data: { roles: ['super-admin'], tenants: [{ tenant: a.site.id }] },
    })
    const user = await payload.findByID({ collection: 'users', id: b.user.id, depth: 0 })
    expect(user.roles).toEqual(['user'])
    expect(user.tenants?.map((t) => t.tenant)).toEqual([b.site.id])
    await payload.update({ collection: 'sites', id: b.site.id, data: { published: { x: 1 }, slug: a.site.slug + 'x' }, ...b.as })
    const site = await payload.findByID({ collection: 'sites', id: b.site.id })
    expect(site.published ?? null).toBeNull()
    expect(site.slug).toBe(b.site.slug)
  })

  it('gives nothing to anonymous visitors', async () => {
    for (const collection of ['users', 'sites', 'pages', 'media', 'enquiries'] as const) {
      await expect(payload.find({ collection, overrideAccess: false })).rejects.toThrow()
    }
    await expect(payload.create({ collection: 'users', overrideAccess: false, data: { email: `x-${run}@example.com`, password: 'correct-horse-battery', roles: ['user'] } })).rejects.toThrow()
  })

  it('ignores roles sent to the open first-user endpoint', async () => {
    const u = await payload.create({ collection: 'users', data: { email: `first-${run}@example.com`, password: 'correct-horse-battery', roles: ['super-admin'] } })
    expect(u.roles).toEqual(['user'])
  })
})

describe('publishing', () => {
  it('is blocked until legal blanks are filled and reviewed', async () => {
    const snapshot = await buildSnapshot(payload, a.site.id)
    expect(snapshot.pages).toHaveLength(10)
    const blockers = publishBlockers(snapshot, false).join(' ')
    expect(blockers).toContain('Privacy policy')
    expect(blockers).toContain('Terms of use')
    expect(blockers).toContain('lawyer')
  })

  it('refuses a taken address', async () => {
    await expect(createAccount(payload, { email: `new-${run}@example.com`, password: 'correct-horse-battery', business: 'n', address: a.site.slug, template: 'minimal' })).rejects.toThrow('taken')
  })

  it('escapes spreadsheet formulas in the CSV export', () => {
    expect(csvCell('=1+1')).toBe(`"'=1+1"`)
  })
})
