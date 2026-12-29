import type { CollectionConfig, Field } from 'payload'
import { signedIn, superAdminOnly } from '../access'
import { assertOwnMedia, idOf } from '../access/ownMedia'
import { PAGE_KEYS } from '../lib/pages'

const image: Field = { name: 'image', type: 'upload', relationTo: 'media' }

/** Draft content. A fixed set of pages is created for every site at sign-up. */
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'key', 'updatedAt'] },
  access: { create: superAdminOnly, delete: superAdminOnly, read: signedIn, update: signedIn },
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        type Section = { image?: unknown; items?: { image?: unknown }[] }
        const sections: Section[] = data?.sections ?? []
        await assertOwnMedia(req, idOf(data?.tenant ?? originalDoc?.tenant), [
          data?.image,
          ...sections.flatMap((s) => [s.image, ...(s.items ?? []).map((i) => i.image)]),
        ])
        return data
      },
    ],
  },
  fields: [
    { name: 'key', type: 'select', required: true, options: [...PAGE_KEYS] },
    { name: 'title', type: 'text', required: true, maxLength: 160 },
    { name: 'navLabel', type: 'text', required: true, maxLength: 40 },
    { name: 'visible', type: 'checkbox', defaultValue: true },
    { name: 'intro', type: 'textarea', maxLength: 600 },
    image,
    {
      name: 'sections',
      type: 'array',
      maxRows: 30,
      fields: [
        { name: 'heading', type: 'text', maxLength: 160 },
        { name: 'body', type: 'textarea', maxLength: 6000 },
        image,
        {
          name: 'items',
          type: 'array',
          maxRows: 30,
          fields: [
            { name: 'title', type: 'text', maxLength: 160 },
            { name: 'text', type: 'textarea', maxLength: 1000 },
            image,
          ],
        },
      ],
    },
    { name: 'metaTitle', type: 'text', maxLength: 70 },
    { name: 'metaDescription', type: 'textarea', maxLength: 170 },
  ],
}
