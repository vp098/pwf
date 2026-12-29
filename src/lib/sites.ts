import type { Payload } from 'payload'
import { toSlug, slugError } from './slug'
import { starterPages, TEMPLATES, type TemplateKey } from './templates'

export class SignupError extends Error {}

export type NewSite = {
  email: string
  password: string
  business: string
  address: string
  template: TemplateKey
}

/** Creates a business's account, site and starter pages. */
export const createAccount = async (payload: Payload, input: NewSite) => {
  const email = input.email.trim().toLowerCase()
  const business = input.business.trim()
  const slug = toSlug(input.address || business)

  if (!/^\S+@\S+\.\S+$/.test(email)) throw new SignupError('Enter a valid email address.')
  if (input.password.length < 10) throw new SignupError('Use a password of at least 10 characters.')
  if (!business || business.length > 120) throw new SignupError('Enter your business name.')
  const problem = slugError(slug)
  if (problem) throw new SignupError(problem)

  const taken = async (collection: 'users' | 'sites', field: string, value: string) =>
    (await payload.count({ collection, where: { [field]: { equals: value } } })).totalDocs > 0
  if (await taken('users', 'email', email)) throw new SignupError('That email already has an account.')
  if (await taken('sites', 'slug', slug)) throw new SignupError('That site address is taken.')

  const site = await payload.create({
    collection: 'sites',
    data: { name: business, slug, template: input.template, contactEmail: email, ...TEMPLATES[input.template].brand },
  })

  try {
    for (const page of starterPages(input.template, business, email)) {
      await payload.create({ collection: 'pages', data: { ...page, tenant: site.id, visible: true } as never })
    }
    const user = await payload.create({
      collection: 'users',
      data: { email, password: input.password, roles: ['user'], tenants: [{ tenant: site.id }] } as never,
      context: { trusted: true },
    })
    return { site, user }
  } catch (error) {
    // Removing the site also removes its pages.
    await payload.delete({ collection: 'sites', id: site.id })
    throw error
  }
}
