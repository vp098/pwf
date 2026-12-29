import type { ReactNode } from 'react'
import { requireSite } from '@/lib/auth'
import { signOut } from '../actions'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { site } = await requireSite()
  return (
    <div className="app">
      <header className="bar">
        <strong>{site.name as string}</strong>
        <nav>
          <a href="/dashboard">Pages and publish</a>
          <a href="/dashboard/brand">Look and brand</a>
          <a href="/dashboard/business">Business details</a>
          <a href="/dashboard/enquiries">Enquiries</a>
          <a href="/preview" target="_blank">Preview</a>
        </nav>
        <form action={signOut}><button className="link">Sign out</button></form>
      </header>
      {children}
    </div>
  )
}
