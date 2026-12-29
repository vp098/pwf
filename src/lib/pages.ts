export const PAGE_KEYS = [
  'home', 'about', 'services', 'industries', 'certifications', 'contact',
  'privacy', 'terms', 'cookies', 'disclaimer',
] as const

export type PageKey = (typeof PAGE_KEYS)[number]

export const LEGAL_KEYS: PageKey[] = ['privacy', 'terms', 'cookies', 'disclaimer']
/** Pages a business may hide from its site. */
export const OPTIONAL_KEYS: PageKey[] = ['about', 'services', 'industries', 'certifications']

export const isPageKey = (v: unknown): v is PageKey => (PAGE_KEYS as readonly unknown[]).includes(v)
export const pagePath = (key: PageKey): string => (key === 'home' ? '' : `/${key}`)
