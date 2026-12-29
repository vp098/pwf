import type { CollectionConfig } from 'payload'
import { signedIn, superAdminField, superAdminOnly } from '../access'
import { assertOwnMedia } from '../access/ownMedia'
import { FONTS, isHexColor } from '../lib/brand'
import { slugError } from '../lib/slug'
import { TEMPLATE_KEYS } from '../lib/templates'

const color = (name: string, defaultValue: string) => ({
  name,
  type: 'text' as const,
  required: true,
  defaultValue,
  validate: (v: unknown) => isHexColor(v) || 'Use a colour like #1a4d8f',
})

const font = (name: string) => ({
  name,
  type: 'select' as const,
  required: true,
  defaultValue: 'system',
  options: Object.entries(FONTS).map(([value, f]) => ({ value, label: f.label })),
})

/** Only the publish action (which checks ownership) and the platform owner write these. */
const serverOnly = { create: superAdminField, update: superAdminField }

/** One business website. This is the "tenant" for the multi-tenant plugin. */
export const Sites: CollectionConfig = {
  slug: 'sites',
  admin: { useAsTitle: 'name' },
  access: { create: superAdminOnly, delete: superAdminOnly, read: signedIn, update: signedIn },
  hooks: {
    beforeValidate: [
      // Sites are the tenant itself, so the plugin does not restrict their uploads. Do it here.
      async ({ data, originalDoc, req }) => {
        await assertOwnMedia(req, originalDoc?.id, [data?.logo, data?.headingFontFile, data?.bodyFontFile])
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      access: serverOnly,
      validate: (v: unknown) => slugError(String(v ?? '')) ?? true,
    },
    { name: 'template', type: 'select', required: true, options: [...TEMPLATE_KEYS] },
    { name: 'tagline', type: 'text', maxLength: 200 },
    { name: 'contactEmail', type: 'email' },
    { name: 'phone', type: 'text', maxLength: 40 },
    { name: 'address', type: 'textarea', maxLength: 400 },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    color('primaryColor', '#1a4d8f'),
    color('accentColor', '#e8a317'),
    color('backgroundColor', '#ffffff'),
    color('textColor', '#1c2430'),
    font('headingFont'),
    font('bodyFont'),
    { name: 'headingFontFile', type: 'upload', relationTo: 'media' },
    { name: 'bodyFontFile', type: 'upload', relationTo: 'media' },
    { name: 'legalReviewed', type: 'checkbox', defaultValue: false },
    // Snapshot of the whole site as visitors see it. Editing never changes it; publishing does.
    { name: 'published', type: 'json', access: serverOnly },
    { name: 'publishedAt', type: 'date', access: serverOnly },
  ],
}
