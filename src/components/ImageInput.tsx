'use client'

import { useState } from 'react'
import { uploadFile } from '@/app/(app)/actions'
import { actionProblem } from '@/lib/actionError'
import { MAX_UPLOAD_BYTES } from '@/lib/limits'

export type Upload = { id: number; url: string } | null

export function ImageInput({
  label, value, onChange, accept = 'image/png,image/jpeg,image/webp,image/gif', name,
}: {
  label: string
  value: Upload
  onChange: (value: Upload) => void
  accept?: string
  /** Set to include the upload's id in a surrounding form. */
  name?: string
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isFont = accept.includes('woff2')

  return (
    <div className="upload">
      <span className="label">{label}</span>
      {name && <input type="hidden" name={name} value={value?.id ?? ''} />}
      {value && (isFont ? <span>Font uploaded</span> : <img src={value.url} alt="" />)}
      <input
        type="file"
        accept={accept}
        aria-label={label}
        disabled={busy}
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          setError('')
          if (file.size > MAX_UPLOAD_BYTES) {
            setError(`That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. Files must be 4 MB or smaller.`)
            return
          }
          setBusy(true)
          const form = new FormData()
          form.set('file', file)
          try {
            const result = await uploadFile(form)
            if (result.id && result.url) onChange({ id: result.id, url: result.url })
            else setError(result.error ?? 'Upload failed.')
          } catch (e) {
            setError(`Upload failed. ${actionProblem(e)}`)
          }
          setBusy(false)
        }}
      />
      {busy && <span>Uploading…</span>}
      {value && (
        <button type="button" className="link" onClick={() => onChange(null)}>
          Remove
        </button>
      )}
      {error && <span className="notice bad">{error}</span>}
    </div>
  )
}
