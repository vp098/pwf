import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/inter'
import '@fontsource-variable/source-sans-3'
import '@fontsource-variable/montserrat'
import '@fontsource-variable/lora'
import '@fontsource-variable/merriweather'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/600.css'
import './styles.css'

export const metadata: Metadata = { title: 'PWF: build your business website' }

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
