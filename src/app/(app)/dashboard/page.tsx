import { ActionForm } from '@/components/ActionForm'
import { requireSite } from '@/lib/auth'
import { LEGAL_KEYS } from '@/lib/pages'
import { buildSnapshot, publishBlockers } from '@/lib/snapshot'
import { siteUrl } from '@/lib/urls'
import { publish, unpublish } from '../actions'

export default async function Dashboard() {
  const { payload, site, siteId } = await requireSite()
  const snapshot = await buildSnapshot(payload, siteId)
  const live = Boolean(site.published)
  const changed = live && JSON.stringify(sort(site.published)) !== JSON.stringify(sort(snapshot))
  const blockers = publishBlockers(snapshot, Boolean(site.legalReviewed))
  const url = siteUrl(snapshot.slug)

  return (
    <main className="narrow">
      <h1>Your site</h1>
      <p>
        {live ? <>Live at <a href={url} target="_blank">{url}</a>.{changed && ' You have changes that are not published yet.'}</> : 'Not published yet.'}
      </p>

      <h2>Pages</h2>
      <ul className="list">
        {snapshot.pages.map((p) => (
          <li key={p.key}>
            <a href={`/dashboard/pages/${p.key}`}>{p.navLabel}</a>
            <span>
              {LEGAL_KEYS.includes(p.key) ? 'Legal draft' : ''}
              {!p.visible ? 'Hidden' : ''}
            </span>
          </li>
        ))}
      </ul>

      <h2>Publish</h2>
      {blockers.length > 0 && (
        <ul className="notice">{blockers.map((b) => <li key={b}>{b}</li>)}</ul>
      )}
      <ActionForm action={publish} submit={live ? 'Publish changes' : 'Publish'}>
        <label className="check">
          <input type="checkbox" name="legalReviewed" defaultChecked={Boolean(site.legalReviewed)} />
          <span>A lawyer has reviewed my privacy policy, terms, cookie notice and disclaimer. The starter text is a draft, not legal advice.</span>
        </label>
      </ActionForm>
      {live && (
        <form action={unpublish}><button className="link">Take the site offline</button></form>
      )}
    </main>
  )
}

/** Postgres JSON does not keep key order, so compare with keys sorted. */
function sort(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sort)
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, sort(v)]))
  return value
}
