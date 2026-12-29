import { postgresAdapter } from '@payloadcms/db-postgres'
import { multiTenantPlugin } from '@payloadcms/plugin-multi-tenant'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import { isSuperAdmin } from './access'
import { Enquiries } from './collections/Enquiries'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Sites } from './collections/Sites'
import { Users } from './collections/Users'
import { BLOB_ENABLED } from './lib/blob'
import { blobAdapter } from './lib/blobAdapter'
import { SERVER_URL, TRUSTED_ORIGINS } from './lib/env'
import { MAX_UPLOAD_BYTES } from './lib/uploads'

const dirname = path.dirname(fileURLToPath(import.meta.url))

if (!process.env.PAYLOAD_SECRET) throw new Error('PAYLOAD_SECRET is not set')

export default buildConfig({
  serverURL: SERVER_URL,
  csrf: TRUSTED_ORIGINS,
  secret: process.env.PAYLOAD_SECRET,
  admin: { user: Users.slug, importMap: { baseDir: dirname } },
  collections: [Users, Sites, Pages, Media, Enquiries],
  db: postgresAdapter({
    // Serverless functions each open their own pool, so keep it small there.
    pool: { connectionString: process.env.DATABASE_URL, max: process.env.VERCEL ? 5 : 10 },
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  graphQL: { disable: true },
  upload: { limits: { fileSize: MAX_UPLOAD_BYTES }, abortOnLimit: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  plugins: [
    // Uploads go to Vercel Blob when a store is connected, otherwise to UPLOAD_DIR on disk.
    cloudStoragePlugin({
      collections: { media: { adapter: BLOB_ENABLED ? blobAdapter : null, disableLocalStorage: BLOB_ENABLED } },
      enabled: BLOB_ENABLED,
      alwaysInsertFields: true,
    }),
    multiTenantPlugin({
      tenantsSlug: 'sites',
      collections: { pages: {}, media: {}, enquiries: {} },
      userHasAccessToAllTenants: (user) => isSuperAdmin(user),
    }),
  ],
})
