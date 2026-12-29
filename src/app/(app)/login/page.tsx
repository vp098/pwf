import { ActionForm } from '@/components/ActionForm'
import { signIn } from '../actions'

export default function Login() {
  return (
    <main className="app narrow">
      <h1>Sign in</h1>
      <ActionForm action={signIn} submit="Sign in">
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      </ActionForm>
      <p>New here? <a href="/signup">Start your site</a></p>
    </main>
  )
}
