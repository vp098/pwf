import path from 'path'

// Vercel's filesystem is read-only apart from /tmp; real uploads there go to Blob storage.
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || (process.env.VERCEL ? '/tmp/media' : './data/media'))
/** Vercel rejects request bodies over 4.5 MB. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024
/** No SVG: it can carry scripts. */
export const MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'font/woff2']
export const fileUrl = (filename: string) => `/files/${encodeURIComponent(filename)}`
