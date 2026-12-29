import { ActionForm } from '@/components/ActionForm'
import { requireSite } from '@/lib/auth'
import { saveBusiness } from '../../actions'

export default async function Business() {
  const { site } = await requireSite()
  const s = site as Record<string, any>
  return (
    <main className="narrow">
      <h1>Business details</h1>
      <ActionForm action={saveBusiness} submit="Save">
        <label>Business name<input name="name" required maxLength={120} defaultValue={s.name} /></label>
        <label>Tagline<input name="tagline" maxLength={200} defaultValue={s.tagline ?? ''} /></label>
        <label>Contact email<input name="contactEmail" type="email" defaultValue={s.contactEmail ?? ''} /></label>
        <label>Phone<input name="phone" maxLength={40} defaultValue={s.phone ?? ''} /></label>
        <label>Address<textarea name="address" rows={3} maxLength={400} defaultValue={s.address ?? ''} /></label>
      </ActionForm>
    </main>
  )
}
