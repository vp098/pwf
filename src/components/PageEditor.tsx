'use client'

import { useState, useTransition } from 'react'
import { savePage, type PageInput, type Result } from '@/app/(app)/actions'
import { actionProblem } from '@/lib/actionError'
import type { PageKey } from '@/lib/pages'
import { ImageInput, type Upload } from './ImageInput'

export type EditorPage = {
  title: string
  navLabel: string
  intro: string
  visible: boolean
  image: Upload
  sections: {
    uid: string
    heading: string
    body: string
    image: Upload
    items: { uid: string; title: string; text: string; image: Upload }[]
  }[]
  metaTitle: string
  metaDescription: string
}

const uid = () => Math.random().toString(36).slice(2)

export function PageEditor({ pageKey, initial, canHide }: { pageKey: PageKey; initial: EditorPage; canHide: boolean }) {
  const [page, setPage] = useState(initial)
  const [result, setResult] = useState<Result>(null)
  const [dirty, setDirty] = useState(false)
  const [pending, start] = useTransition()

  const change = (patch: Partial<EditorPage>) => {
    setPage((p) => ({ ...p, ...patch }))
    setDirty(true)
    setResult(null)
  }
  const section = (i: number, patch: Partial<EditorPage['sections'][number]>) =>
    change({ sections: page.sections.map((s, n) => (n === i ? { ...s, ...patch } : s)) })
  const item = (i: number, j: number, patch: Partial<EditorPage['sections'][number]['items'][number]>) =>
    section(i, { items: page.sections[i].items.map((it, n) => (n === j ? { ...it, ...patch } : it)) })

  const save = () =>
    start(async () => {
      const input: PageInput = {
        ...page,
        image: page.image?.id ?? null,
        sections: page.sections.map((s) => ({
          heading: s.heading,
          body: s.body,
          image: s.image?.id ?? null,
          items: s.items.map((i) => ({ title: i.title, text: i.text, image: i.image?.id ?? null })),
        })),
      }
      const response = await savePage(pageKey, input).catch((e): Result => ({ ok: false, message: actionProblem(e) }))
      setResult(response)
      if (response?.ok) setDirty(false)
    })

  return (
    <div className="stack">
      <label>Page heading<input value={page.title} maxLength={160} onChange={(e) => change({ title: e.target.value })} /></label>
      <label>Name in the menu<input value={page.navLabel} maxLength={40} onChange={(e) => change({ navLabel: e.target.value })} /></label>
      {canHide && (
        <label className="check">
          <input type="checkbox" checked={page.visible} onChange={(e) => change({ visible: e.target.checked })} />
          Show this page on the site
        </label>
      )}
      <label>Introduction<textarea rows={3} maxLength={600} value={page.intro} onChange={(e) => change({ intro: e.target.value })} /></label>
      <ImageInput label="Header image" value={page.image} onChange={(image) => change({ image })} />

      {page.sections.map((s, i) => (
        <fieldset key={s.uid} className="stack">
          <legend>Section {i + 1}</legend>
          <label>Heading<input value={s.heading} maxLength={160} onChange={(e) => section(i, { heading: e.target.value })} /></label>
          <label>Text<textarea rows={4} maxLength={6000} value={s.body} onChange={(e) => section(i, { body: e.target.value })} /></label>
          <ImageInput label="Section image" value={s.image} onChange={(image) => section(i, { image })} />
          {s.items.map((it, j) => (
            <fieldset key={it.uid} className="stack">
              <legend>Card {j + 1}</legend>
              <label>Title<input value={it.title} maxLength={160} onChange={(e) => item(i, j, { title: e.target.value })} /></label>
              <label>Description<textarea rows={2} maxLength={1000} value={it.text} onChange={(e) => item(i, j, { text: e.target.value })} /></label>
              <ImageInput label="Card image" value={it.image} onChange={(image) => item(i, j, { image })} />
              <button type="button" className="link" onClick={() => section(i, { items: s.items.filter((_, n) => n !== j) })}>Remove card</button>
            </fieldset>
          ))}
          <div className="row">
            <button type="button" className="button quiet" onClick={() => section(i, { items: [...s.items, { uid: uid(), title: '', text: '', image: null }] })}>Add card</button>
            <button type="button" className="link" onClick={() => change({ sections: page.sections.filter((_, n) => n !== i) })}>Remove section</button>
          </div>
        </fieldset>
      ))}
      <button type="button" className="button quiet" onClick={() => change({ sections: [...page.sections, { uid: uid(), heading: '', body: '', image: null, items: [] }] })}>Add section</button>

      <fieldset className="stack">
        <legend>Search engines</legend>
        <label>Title in search results<input value={page.metaTitle} maxLength={70} onChange={(e) => change({ metaTitle: e.target.value })} /></label>
        <label>Description in search results<textarea rows={2} maxLength={170} value={page.metaDescription} onChange={(e) => change({ metaDescription: e.target.value })} /></label>
      </fieldset>

      <div className="savebar">
        <button type="button" className="button" disabled={pending} onClick={save}>{pending ? 'Saving…' : 'Save page'}</button>
        {result && <span role="status" className={result.ok ? 'notice ok' : 'notice bad'}>{result.message}</span>}
        {dirty && !result && <span>Unsaved changes</span>}
      </div>
    </div>
  )
}
