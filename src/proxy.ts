import { NextResponse, type NextRequest } from 'next/server'

/** Serves acme.ROOT_DOMAIN from /s/acme. */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers)
  headers.delete('x-pwf-subdomain')

  const root = process.env.ROOT_DOMAIN?.toLowerCase()
  const host = request.headers.get('host')?.toLowerCase() ?? ''
  const sub = root && host.endsWith(`.${root}`) ? host.slice(0, -(root.length + 1)) : ''

  if (!sub || sub === 'www') return NextResponse.next({ request: { headers } })

  // Only the site itself is reachable on a customer's subdomain, never the builder.
  headers.set('x-pwf-subdomain', sub)
  const url = request.nextUrl.clone()
  url.pathname = `/s/${sub}${url.pathname === '/' ? '' : url.pathname}`
  return NextResponse.rewrite(url, { request: { headers } })
}

export const config = { matcher: ['/((?!_next/|files/|favicon.ico).*)'] }
