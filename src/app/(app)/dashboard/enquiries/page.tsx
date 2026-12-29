import { ENQUIRY_STATUSES } from '@/collections/Enquiries'
import { requireSite } from '@/lib/auth'
import { deleteEnquiry, updateEnquiry } from '../../actions'

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { payload, scoped } = await requireSite()
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const result = await payload.find({ collection: 'enquiries', sort: '-createdAt', limit: 20, page, depth: 0, ...scoped })

  return (
    <main className="narrow">
      <h1>Enquiries</h1>
      {result.totalDocs === 0 ? (
        <p>No enquiries yet. They appear here when someone uses the form on your published site.</p>
      ) : (
        <p>{result.totalDocs} in total. <a href="/dashboard/enquiries/export">Download as CSV</a></p>
      )}
      {(result.docs as Record<string, any>[]).map((e) => (
        <article key={e.id} className="card">
          <h2>{e.name}{e.company ? `, ${e.company}` : ''}</h2>
          <p><a href={`mailto:${e.email}`}>{e.email}</a> {e.phone} · {new Date(e.createdAt).toISOString().slice(0, 10)}</p>
          <p className="pre">{e.message}</p>
          <form action={updateEnquiry} className="stack" key={`${e.id}-${e.updatedAt}`}>
            <input type="hidden" name="id" value={e.id} />
            <label>
              Status
              <select name="status" defaultValue={e.status}>
                {ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label>Notes<textarea name="notes" rows={2} maxLength={4000} defaultValue={e.notes ?? ''} /></label>
            <div className="row">
              <button className="button quiet">Save</button>
              <button className="link" formAction={deleteEnquiry}>Delete enquiry</button>
            </div>
          </form>
        </article>
      ))}
      <div className="row">
        {result.hasPrevPage && <a href={`?page=${page - 1}`}>Newer</a>}
        {result.hasNextPage && <a href={`?page=${page + 1}`}>Older</a>}
      </div>
    </main>
  )
}
