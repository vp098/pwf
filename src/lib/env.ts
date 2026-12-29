/** Settings that have sensible values on Vercel without being set by hand. */

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL

/** Where the builder is served. SERVER_URL wins; on Vercel the production domain is the default. */
export const SERVER_URL = (
  process.env.SERVER_URL || (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000')
).replace(/\/$/, '')

/** Origins that may use a signed-in cookie, including this particular Vercel deployment. */
export const TRUSTED_ORIGINS = [
  SERVER_URL,
  ...[process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean).map((h) => `https://${h}`),
]

/** Vercel overwrites X-Forwarded-For, so it can be trusted there. */
export const TRUST_PROXY = process.env.TRUST_PROXY === 'true' || process.env.VERCEL === '1'
