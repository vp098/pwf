import { ActionForm } from '@/components/ActionForm'
import { TEMPLATES, TEMPLATE_KEYS } from '@/lib/templates'
import { signUp } from '../actions'

export const dynamic = 'force-dynamic'

export default function SignUp() {
  const root = process.env.ROOT_DOMAIN
  return (
    <main className="app narrow">
      <h1>Start your site</h1>
      <ActionForm action={signUp} submit="Create my site">
        <label>Business name<input name="business" required maxLength={120} autoComplete="organization" /></label>
        <label>
          Site address {root ? `(yourname.${root})` : ''}
          <input name="address" maxLength={40} placeholder="Leave empty to use your business name" />
        </label>
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Password (10+ characters)<input name="password" type="password" required minLength={10} autoComplete="new-password" /></label>
        <fieldset className="stack">
          <legend>Template</legend>
          {TEMPLATE_KEYS.map((key, i) => (
            <label key={key} className="check">
              <input type="radio" name="template" value={key} defaultChecked={i === 0} />
              <span><strong>{TEMPLATES[key].label}.</strong> {TEMPLATES[key].description}</span>
            </label>
          ))}
        </fieldset>
      </ActionForm>
      <p>Already have an account? <a href="/login">Sign in</a></p>
    </main>
  )
}
