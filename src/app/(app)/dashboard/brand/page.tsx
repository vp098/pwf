import { ActionForm } from '@/components/ActionForm'
import { BrandUploads } from '@/components/BrandUploads'
import { requireSite } from '@/lib/auth'
import { FONTS } from '@/lib/brand'
import { TEMPLATES, TEMPLATE_KEYS } from '@/lib/templates'
import { fileUrl } from '@/lib/uploads'
import { saveBrand } from '../../actions'

const COLORS = [
  ['primaryColor', 'Main colour'],
  ['accentColor', 'Accent colour'],
  ['backgroundColor', 'Background'],
  ['textColor', 'Text'],
] as const

export default async function Brand() {
  const { site } = await requireSite()
  const s = site as Record<string, any>
  const upload = (m: any) => (m?.filename ? { id: m.id, url: fileUrl(m.filename) } : null)
  return (
    <main className="narrow">
      <h1>Look and brand</h1>
      <ActionForm action={saveBrand} submit="Save">
        <label>
          Template (your text and images are kept)
          <select name="template" defaultValue={s.template}>
            {TEMPLATE_KEYS.map((k) => <option key={k} value={k}>{TEMPLATES[k].label}</option>)}
          </select>
        </label>
        <div className="row">
          {COLORS.map(([name, label]) => (
            <label key={name}>{label}<input type="color" name={name} defaultValue={s[name]} /></label>
          ))}
        </div>
        {(['headingFont', 'bodyFont'] as const).map((name) => (
          <label key={name}>
            {name === 'headingFont' ? 'Heading font' : 'Body font'}
            <select name={name} defaultValue={s[name]}>
              {Object.entries(FONTS).map(([value, f]) => <option key={value} value={value}>{f.label}</option>)}
            </select>
          </label>
        ))}
        <BrandUploads logo={upload(s.logo)} headingFont={upload(s.headingFontFile)} bodyFont={upload(s.bodyFontFile)} />
      </ActionForm>
    </main>
  )
}
