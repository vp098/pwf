const RESERVED = new Set([
  'admin', 'api', 'app', 'assets', 'blog', 'dashboard', 'files', 'help', 'login', 'mail',
  'preview', 's', 'signup', 'smtp', 'static', 'status', 'support', 'www',
])

export const toSlug = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '')

/** A site address becomes a subdomain, so it must be a valid DNS label. */
export const slugError = (slug: string): string | null => {
  if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug))
    return 'Use 3 to 40 letters, numbers or hyphens, starting and ending with a letter or number.'
  if (RESERVED.has(slug)) return 'That address is reserved. Please choose another.'
  return null
}
