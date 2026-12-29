import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'
import { deleteBlob, putBlob, readBlob } from './blob'
import { fileUrl } from './uploads'

/** Tells Payload to keep uploads in Vercel Blob. Visitors read them through /files. */
export const blobAdapter: Adapter = () => ({
  name: 'vercel-blob',
  generateURL: ({ filename }) => fileUrl(filename),
  handleUpload: async ({ file, storageFilePath }) => {
    await putBlob(storageFilePath, file.buffer, file.mimeType)
  },
  handleDelete: ({ storageFilePath }) => deleteBlob(storageFilePath),
  staticHandler: async (_req, { params }) => {
    const stream = await readBlob(params.filename)
    return stream ? new Response(stream) : new Response('Not found', { status: 404 })
  },
})
