import path from 'path'

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || './data/media')
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
/** No SVG: it can carry scripts. */
export const MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'font/woff2']
export const fileUrl = (filename: string) => `/files/${encodeURIComponent(filename)}`
