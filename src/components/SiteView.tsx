import type { CSSProperties } from 'react'
import { FONTS, readableOn, type FontKey } from '@/lib/brand'
import { LEGAL_KEYS, pagePath } from '@/lib/pages'
import type { Snapshot, SnapshotPage } from '@/lib/snapshot'
import { CookieNotice } from './CookieNotice'
import { EnquiryForm } from './EnquiryForm'

const paragraphs = (value: string) =>
  value.split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)

/** Renders one page of a business site, from a published snapshot or a live preview. */
export function SiteView({ site, page, base, preview }: { site: Snapshot; page: SnapshotPage; base: string; preview?: boolean }) {
  const href = (p: SnapshotPage) => base + pagePath(p.key) || '/'
  const link = (key: SnapshotPage['key']) => base + pagePath(key) || '/'
  const visible = site.pages.filter((p) => p.visible)

  // An uploaded font only applies when "My own font" is selected.
  const faces: string[] = []
  const stack = (choice: FontKey, fileUrl: string | null, family: string) => {
    if (choice !== 'custom' || !fileUrl) return FONTS[choice].stack
    faces.push(`@font-face{font-family:'${family}';src:url('${fileUrl}') format('woff2');font-display:swap}`)
    return `'${family}', ${FONTS.custom.stack}`
  }
  const style = {
    '--primary': site.colors.primary,
    '--on-primary': readableOn(site.colors.primary),
    '--accent': site.colors.accent,
    '--on-accent': readableOn(site.colors.accent),
    '--bg': site.colors.background,
    '--text': site.colors.text,
    '--heading': stack(site.headingFont, site.headingFontUrl, 'brand-heading'),
    '--body': stack(site.bodyFont, site.bodyFontUrl, 'brand-body'),
  } as CSSProperties

  return (
    <div className={`site t-${site.template}`} style={style}>
      {faces.length > 0 && <style>{faces.join('')}</style>}
      <header className="site-header">
        <a className="brand" href={link('home')}>
          {site.logo ? <img src={site.logo} alt={site.name} /> : site.name}
        </a>
        <nav>
          {visible.filter((p) => !LEGAL_KEYS.includes(p.key)).map((p) => (
            <a key={p.key} href={href(p)} aria-current={p.key === page.key ? 'page' : undefined}>{p.navLabel}</a>
          ))}
        </nav>
      </header>

      <main>
        <section className="hero">
          <div>
            <h1>{page.title}</h1>
            {page.key === 'home' && site.tagline && <p className="tagline">{site.tagline}</p>}
            {page.intro && <p>{page.intro}</p>}
            {page.key === 'home' && <a className="cta" href={link('contact')}>Make an enquiry</a>}
          </div>
          {page.image && <img src={page.image} alt="" />}
        </section>

        {page.sections.map((s, i) => (
          <section key={i} className="block">
            {s.heading && <h2>{s.heading}</h2>}
            {s.body && paragraphs(s.body)}
            {s.image && <img className="wide" src={s.image} alt={s.heading} />}
            {s.items.length > 0 && (
              <div className="cards">
                {s.items.map((it, j) => (
                  <article key={j}>
                    {it.image && <img src={it.image} alt={it.title} />}
                    <h3>{it.title}</h3>
                    <p>{it.text}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        ))}

        {page.key === 'contact' && (
          <section className="block contact">
            <div>
              {site.address && <p className="pre">{site.address}</p>}
              {site.phone && <p><a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a></p>}
              {site.contactEmail && <p><a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></p>}
            </div>
            {preview ? (
              <p className="notice">The enquiry form appears here on the published site.</p>
            ) : (
              <EnquiryForm slug={site.slug} privacyHref={link('privacy')} />
            )}
          </section>
        )}
      </main>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <nav>
          {visible.filter((p) => LEGAL_KEYS.includes(p.key)).map((p) => (
            <a key={p.key} href={href(p)}>{p.navLabel}</a>
          ))}
        </nav>
      </footer>
      {!preview && <CookieNotice href={link('cookies')} />}
    </div>
  )
}
