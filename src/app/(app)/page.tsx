import { TEMPLATES, TEMPLATE_KEYS } from '@/lib/templates'

export default function Landing() {
  return (
    <main className="app narrow">
      <h1>Build your business website</h1>
      <p>Pick a template, add your words, images and brand, then preview and publish. Enquiries from your site land in your own leads list.</p>
      <div className="row">
        <a className="button" href="/signup">Start your site</a>
        <a className="button quiet" href="/login">Sign in</a>
      </div>
      <div className="grid">
        {TEMPLATE_KEYS.map((key) => (
          <div key={key} className="card">
            <h2>{TEMPLATES[key].label}</h2>
            <p>{TEMPLATES[key].description}</p>
          </div>
        ))}
      </div>
    </main>
  )
}
