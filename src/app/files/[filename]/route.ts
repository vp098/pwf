import { readFile } from 'fs/promises'
import path from 'path'
import { db } from '@/lib/auth'
import { BLOB_TOKEN, blobBaseUrl } from '@/lib/env'
import { UPLOAD_DIR } from '@/lib/uploads'

/** Serves uploaded images and fonts to site visitors. Names are random UUIDs. */
export async function GET(_: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params
  const payload = await db()
  const { docs } = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
  const media = docs[0]
  if (!media?.filename) return new Response('Not found', { status: 404 })
  const headers = {
    'content-type': media.mimeType ?? 'application/octet-stream',
    'x-content-type-options': 'nosniff',
    'cache-control': 'public, max-age=31536000, immutable',
  }
  if (BLOB_TOKEN) {
    const stored = await fetch(`${blobBaseUrl()}/${encodeURIComponent(media.filename)}`)
    if (!stored.ok) return new Response('Not found', { status: 404 })
    return new Response(stored.body, { headers })
  }
  try {
    const data = await readFile(path.join(UPLOAD_DIR, path.basename(media.filename)))
    return new Response(new Uint8Array(data), { headers })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
