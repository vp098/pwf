// Usage: ADMIN_EMAIL=you@example.com ADMIN_PASSWORD=... pnpm create-admin
import { getPayload } from 'payload'
import config from '../src/payload.config'

const email = process.env.ADMIN_EMAIL
const password = process.env.ADMIN_PASSWORD
if (!email || !password || password.length < 10) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters).')
  process.exit(1)
}

const payload = await getPayload({ config })
await payload.create({
  collection: 'users',
  data: { email, password, roles: ['super-admin'] },
  context: { trusted: true },
})
console.log(`Platform admin ${email} created. Sign in at /admin.`)
process.exit(0)
