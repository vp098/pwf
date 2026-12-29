import { postgresAdapter } from '@payloadcms/db-postgres'
import { multiTenantPlugin } from '@payloadcms/plugin-multi-tenant'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import { isSuperAdmin } from './access'
import { Enquiries } from './collections/Enquiries'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Sites } from './collections/Sites'
import { Users } from './collections/Users'
import { MAX_UPLOAD_BYTES } from './lib/uploads'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const serverURL = process.env.SERVER_URL || 'http://localhost:3000'

if (!process.env.PAYLOAD_SECRET) throw new Error('PAYLOAD_SECRET is not set')

export default buildConfig({
  serverURL,
  csrf: [serverURL],
  secret: process.env.PAYLOAD_SECRET,
  admin: { user: Users.slug, importMap: { baseDir: dirname } },
  collections: [Users, Sites, Pages, Media, Enquiries],
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  graphQL: { disable: true },
  upload: { limits: { fileSize: MAX_UPLOAD_BYTES }, abortOnLimit: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  plugins: [
    multiTenantPlugin({
      tenantsSlug: 'sites',
      collections: { pages: {}, media: {}, enquiries: {} },
      userHasAccessToAllTenants: (user) => isSuperAdmin(user),
    }),
  ],
})
