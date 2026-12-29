import { SERVER_URL } from './env'

/** Public address of a published site. */
export const siteUrl = (slug: string): string => {
  const root = process.env.ROOT_DOMAIN
  return root ? `${new URL(SERVER_URL).protocol}//${slug}.${root}` : `${SERVER_URL}/s/${slug}`
}
