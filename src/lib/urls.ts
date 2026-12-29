/** Public address of a published site. */
export const siteUrl = (slug: string): string => {
  const server = process.env.SERVER_URL || 'http://localhost:3000'
  const root = process.env.ROOT_DOMAIN
  return root ? `${new URL(server).protocol}//${slug}.${root}` : `${server}/s/${slug}`
}
