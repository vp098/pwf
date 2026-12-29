import { randomUUID } from 'crypto'
import path from 'path'
import type { CollectionConfig } from 'payload'
import { signedIn, superAdminOnly } from '../access'
import { MIME_TYPES, UPLOAD_DIR } from '../lib/uploads'

export const Media: CollectionConfig = {
  slug: 'media',
  access: { create: signedIn, read: signedIn, update: superAdminOnly, delete: signedIn },
  upload: { staticDir: UPLOAD_DIR, mimeTypes: MIME_TYPES },
  hooks: {
    beforeOperation: [
      // Random names: visitors fetch files by name, so names must not be guessable
      // or collide between businesses.
      ({ operation, req }) => {
        if ((operation === 'create' || operation === 'update') && req.file) {
          req.file.name = `${randomUUID()}${path.extname(req.file.name).toLowerCase()}`
        }
      },
    ],
  },
  fields: [{ name: 'alt', type: 'text', maxLength: 200 }],
}
