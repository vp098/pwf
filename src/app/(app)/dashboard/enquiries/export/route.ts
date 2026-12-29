import { requireSite } from '@/lib/auth'
import { csvCell } from '@/lib/csv'

export const dynamic = 'force-dynamic'

const COLUMNS = ['createdAt', 'name', 'email', 'phone', 'company', 'message', 'status', 'notes']

export async function GET() {
  const { payload, scoped } = await requireSite()
  const { docs } = await payload.find({ collection: 'enquiries', sort: '-createdAt', pagination: false, depth: 0, ...scoped })
  const rows = [COLUMNS, ...(docs as unknown as Record<string, unknown>[]).map((d) => COLUMNS.map((c) => d[c]))]
  return new Response(rows.map((r) => r.map(csvCell).join(',')).join('\r\n'), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': 'attachment; filename="enquiries.csv"',
    },
  })
}
