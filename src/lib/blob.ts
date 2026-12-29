import { del, get, put } from '@vercel/blob'
import { APIError } from 'payload'

/**
 * Vercel Blob. The SDK signs in with either BLOB_READ_WRITE_TOKEN or, for a store connected
 * to the project without one, BLOB_STORE_ID plus the deployment's own OIDC identity.
 */
export const BLOB_ENABLED = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)

// A store is either public or private and the environment does not say which, so try both.
type Access = 'public' | 'private'
let preferred: Access = 'public'
const accessOrder = (): Access[] => (preferred === 'public' ? ['public', 'private'] : ['private', 'public'])

export const putBlob = async (name: string, data: Buffer, contentType: string): Promise<void> => {
  let failure: unknown
  for (const access of accessOrder()) {
    try {
      await put(name, data, { access, contentType, addRandomSuffix: false, allowOverwrite: true })
      preferred = access
      return
    } catch (error) {
      failure ??= error
    }
  }
  console.error(failure)
  throw new APIError(`Image storage refused the file. ${(failure as Error)?.message ?? ''}`.trim(), 400)
}

export const readBlob = async (name: string): Promise<ReadableStream | null> => {
  // Lets a local stand-in server be used for checks; unset in real deployments.
  const base = process.env.STORAGE_VERCEL_BLOB_BASE_URL
  if (base) {
    const res = await fetch(`${base}/${encodeURIComponent(name)}`)
    return res.ok ? res.body : null
  }
  for (const access of accessOrder()) {
    try {
      const result = await get(name, { access })
      if (result?.stream) {
        preferred = access
        return result.stream
      }
    } catch (error) {
      console.error(error)
    }
  }
  return null
}

export const deleteBlob = (name: string): Promise<void> => del(name)
