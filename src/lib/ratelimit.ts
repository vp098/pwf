import { headers } from 'next/headers'
import { TRUST_PROXY } from './env'

const hits = new Map<string, number[]>()

/**
 * In-memory limiter: good for a single server. Move to a shared store before
 * running more than one instance.
 */
export const allow = (key: string, max: number, windowMs: number): boolean => {
  const now = Date.now()
  if (hits.size > 10_000) hits.clear()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (recent.length >= max) return false
  hits.set(key, [...recent, now])
  return true
}

/** Without a trusted proxy the client address is unknown, so callers share one bucket. */
export const clientKey = async (): Promise<string> =>
  TRUST_PROXY
    ? ((await headers()).get('x-forwarded-for')?.split(',').pop()?.trim() ?? 'unknown')
    : 'all'
