'use server'

import config from '@payload-config'
import { login, logout } from '@payloadcms/next/auth'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { db, requireSite } from '@/lib/auth'
import { isFontKey, isHexColor } from '@/lib/brand'
import { BLOB_ENABLED } from '@/lib/blob'
import { TRUST_PROXY } from '@/lib/env'
import { isPageKey, LEGAL_KEYS, OPTIONAL_KEYS, type PageKey } from '@/lib/pages'
import { allow, clientKey } from '@/lib/ratelimit'
import { createAccount, SignupError } from '@/lib/sites'
import { buildSnapshot, publishBlockers } from '@/lib/snapshot'
import { isTemplateKey } from '@/lib/templates'
import { fileUrl, MAX_UPLOAD_BYTES, MIME_TYPES } from '@/lib/uploads'
import { ENQUIRY_STATUSES } from '@/collections/Enquiries'

export type Result = { ok: boolean; message: string } | null

const text = (form: FormData, name: string) => String(form.get(name) ?? '').trim()
const ok = (message: string): Result => ({ ok: true, message })
const fail = (message: string): Result => ({ ok: false, message })

/** Payload's validation errors are written for people; anything else is not. */
const explain = (error: unknown): Result => {
  const e = error as { status?: number; message?: string }
  if (e?.status && e.status < 500 && e.message) return fail(e.message)
  console.error(error)
  return fail('Something went wrong. Please try again.')
}

export async function signUp(_: Result, form: FormData): Promise<Result> {
  if (!allow(`signup:${await clientKey()}`, 20, 60 * 60 * 1000))
    return fail('Too many sign-ups from here. Try again later.')
  const template = text(form, 'template')
  if (!isTemplateKey(template)) return fail('Pick a template.')
  const email = text(form, 'email')
  const password = String(form.get('password') ?? '')
  try {
    await createAccount(await db(), {
      email, password, template, business: text(form, 'business'), address: text(form, 'address'),
    })
  } catch (error) {
    return error instanceof SignupError ? fail(error.message) : explain(error)
  }
  await login({ collection: 'users', config, email: email.toLowerCase(), password })
  redirect('/dashboard')
}

export async function signIn(_: Result, form: FormData): Promise<Result> {
  if (!allow(`login:${await clientKey()}`, 60, 15 * 60 * 1000))
    return fail('Too many attempts. Try again later.')
  try {
    await login({ collection: 'users', config, email: text(form, 'email').toLowerCase(), password: String(form.get('password') ?? '') })
  } catch {
    return fail('Email or password is not right.')
  }
  redirect('/dashboard')
}

export async function signOut() {
  await logout({ config })
  redirect('/')
}

export async function uploadFile(form: FormData): Promise<{ id?: number; url?: string; error?: string }> {
  const { payload, siteId, scoped, user } = await requireSite()
  if (process.env.VERCEL && !BLOB_ENABLED)
    return { error: 'Image storage is not set up: connect a Blob store to this project in Vercel and redeploy.' }
  const file = form.get('file')
  if (!(file instanceof File) || !file.size) return { error: 'Choose a file.' }
  if (file.size > MAX_UPLOAD_BYTES) return { error: 'Files must be 4 MB or smaller.' }
  if (!MIME_TYPES.includes(file.type) && !file.name.toLowerCase().endsWith('.woff2'))
    return { error: 'Use a PNG, JPG, WebP or GIF image (or .woff2 for fonts).' }
  if (!allow(`upload:${user.id}`, 100, 60 * 60 * 1000)) return { error: 'Too many uploads. Try again later.' }
  try {
    const media = await payload.create({
      collection: 'media',
      data: { tenant: siteId } as never,
      file: { data: Buffer.from(await file.arrayBuffer()), mimetype: file.type, name: file.name, size: file.size },
      ...scoped,
    })
    return { id: media.id as number, url: fileUrl(media.filename as string) }
  } catch (error) {
    return { error: explain(error)!.message }
  }
}

export type PageInput = {
  title: string
  navLabel: string
  intro: string
  visible: boolean
  image: number | null
  sections: {
    heading: string
    body: string
    image: number | null
    items: { title: string; text: string; image: number | null }[]
  }[]
  metaTitle: string
  metaDescription: string
}

export async function savePage(key: PageKey, input: PageInput): Promise<Result> {
  const { payload, siteId, scoped } = await requireSite()
  if (!isPageKey(key)) return fail('Unknown page.')
  const { docs } = await payload.find({
    collection: 'pages',
    where: { and: [{ tenant: { equals: siteId } }, { key: { equals: key } }] },
    limit: 1,
    ...scoped,
  })
  if (!docs[0]) return fail('Page not found.')
  try {
    // Pick fields one by one: the input comes from the browser.
    await payload.update({
      collection: 'pages',
      id: docs[0].id,
      data: {
        title: input.title,
        navLabel: input.navLabel,
        intro: input.intro,
        visible: OPTIONAL_KEYS.includes(key) ? Boolean(input.visible) : true,
        image: input.image,
        sections: input.sections.map((s) => ({
          heading: s.heading,
          body: s.body,
          image: s.image,
          items: s.items.map((i) => ({ title: i.title, text: i.text, image: i.image })),
        })),
        metaTitle: input.metaTitle,
        metaDescription: input.metaDescription,
      } as never,
      ...scoped,
    })
    // Changed legal text needs a fresh review.
    if (LEGAL_KEYS.includes(key))
      await payload.update({ collection: 'sites', id: siteId, data: { legalReviewed: false }, ...scoped })
  } catch (error) {
    return explain(error)
  }
  revalidatePath('/dashboard', 'layout')
  return ok('Saved. Preview to check it, then publish.')
}

export async function saveBusiness(_: Result, form: FormData): Promise<Result> {
  const { payload, siteId, scoped } = await requireSite()
  try {
    await payload.update({
      collection: 'sites',
      id: siteId,
      data: {
        name: text(form, 'name'),
        tagline: text(form, 'tagline'),
        contactEmail: text(form, 'contactEmail') || null,
        phone: text(form, 'phone'),
        address: text(form, 'address'),
      },
      ...scoped,
    })
  } catch (error) {
    return explain(error)
  }
  revalidatePath('/dashboard', 'layout')
  return ok('Saved.')
}

export async function saveBrand(_: Result, form: FormData): Promise<Result> {
  const { payload, siteId, scoped } = await requireSite()
  const data: Record<string, unknown> = {}
  const template = text(form, 'template')
  if (isTemplateKey(template)) data.template = template
  for (const name of ['primaryColor', 'accentColor', 'backgroundColor', 'textColor']) {
    const value = text(form, name)
    if (!isHexColor(value)) return fail('Colours must look like #1a4d8f.')
    data[name] = value
  }
  for (const name of ['headingFont', 'bodyFont']) {
    const value = text(form, name)
    if (isFontKey(value)) data[name] = value
  }
  for (const name of ['logo', 'headingFontFile', 'bodyFontFile']) {
    const value = text(form, name)
    data[name] = value ? Number(value) : null
  }
  try {
    await payload.update({ collection: 'sites', id: siteId, data: data as never, ...scoped })
  } catch (error) {
    return explain(error)
  }
  revalidatePath('/dashboard', 'layout')
  return ok('Saved. Preview to check it, then publish.')
}

export async function publish(_: Result, form: FormData): Promise<Result> {
  const { payload, siteId, scoped } = await requireSite()
  const legalReviewed = form.get('legalReviewed') === 'on'
  // Ownership check: this throws unless the user may update this site.
  await payload.update({ collection: 'sites', id: siteId, data: { legalReviewed }, ...scoped })

  const snapshot = await buildSnapshot(payload, siteId)
  const blockers = publishBlockers(snapshot, legalReviewed)
  if (blockers.length) return fail(blockers.join(' '))
  await payload.update({
    collection: 'sites',
    id: siteId,
    data: { published: snapshot as never, publishedAt: new Date().toISOString() },
  })
  revalidatePath('/dashboard', 'layout')
  return ok('Your site is live.')
}

export async function unpublish() {
  const { payload, siteId, scoped } = await requireSite()
  await payload.findByID({ collection: 'sites', id: siteId, ...scoped })
  await payload.update({ collection: 'sites', id: siteId, data: { published: null, publishedAt: null } })
  revalidatePath('/dashboard', 'layout')
}

export async function updateEnquiry(form: FormData) {
  const { payload, scoped } = await requireSite()
  const status = ENQUIRY_STATUSES.find((s) => s === text(form, 'status'))
  await payload.update({
    collection: 'enquiries',
    id: Number(text(form, 'id')),
    data: { status, notes: text(form, 'notes') },
    ...scoped,
  })
  revalidatePath('/dashboard/enquiries')
}

export async function deleteEnquiry(form: FormData) {
  const { payload, scoped } = await requireSite()
  await payload.delete({ collection: 'enquiries', id: Number(text(form, 'id')), ...scoped })
  revalidatePath('/dashboard/enquiries')
}

/** Public: a visitor on a published site sends an enquiry. */
export async function submitEnquiry(_: Result, form: FormData): Promise<Result> {
  const thanks = ok('Thank you. Your enquiry has been sent.')
  if (text(form, 'website')) return thanks // honeypot: only bots fill this in
  if (form.get('consent') !== 'on') return fail('Please agree to the privacy policy.')

  const payload = await db()
  const { docs } = await payload.find({
    collection: 'sites',
    where: { slug: { equals: text(form, 'slug') } },
    limit: 1,
    depth: 0,
  })
  const site = docs[0]
  if (!site?.published) return fail('This site is not accepting enquiries.')
  if (!allow(`enquiry:${site.id}:${await clientKey()}`, TRUST_PROXY ? 5 : 100, 10 * 60 * 1000))
    return fail('Too many enquiries just now. Please try again later.')
  try {
    await payload.create({
      collection: 'enquiries',
      data: {
        tenant: site.id,
        name: text(form, 'name'),
        email: text(form, 'email'),
        phone: text(form, 'phone'),
        company: text(form, 'company'),
        message: text(form, 'message'),
        status: 'new',
      } as never,
    })
  } catch (error) {
    return explain(error)
  }
  return thanks
}
