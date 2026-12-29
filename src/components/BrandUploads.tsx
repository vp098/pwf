'use client'

import { useState } from 'react'
import { ImageInput, type Upload } from './ImageInput'

export function BrandUploads({ logo, headingFont, bodyFont }: { logo: Upload; headingFont: Upload; bodyFont: Upload }) {
  const [l, setLogo] = useState(logo)
  const [h, setHeading] = useState(headingFont)
  const [b, setBody] = useState(bodyFont)
  return (
    <>
      <ImageInput label="Logo" name="logo" value={l} onChange={setLogo} />
      <ImageInput label="Your heading font (.woff2, optional)" name="headingFontFile" accept=".woff2,font/woff2" value={h} onChange={setHeading} />
      <ImageInput label="Your body font (.woff2, optional)" name="bodyFontFile" accept=".woff2,font/woff2" value={b} onChange={setBody} />
    </>
  )
}
