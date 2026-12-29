import { signOut } from '../actions'

export default function NoSite() {
  return (
    <main className="app narrow">
      <h1>This account has no site</h1>
      <p>Platform administrators manage all sites at <a href="/admin">/admin</a>.</p>
      <form action={signOut}><button className="button">Sign out</button></form>
    </main>
  )
}
