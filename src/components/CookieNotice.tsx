'use client'

import { useEffect, useState } from 'react'

export function CookieNotice({ href }: { href: string }) {
  const [show, setShow] = useState(false)
  useEffect(() => setShow(localStorage.getItem('cookie-notice') !== 'closed'), [])
  if (!show) return null
  return (
    <div className="cookie" role="region" aria-label="Cookie notice">
      <span>This site stores only what it needs to work. <a href={href}>Cookie notice</a></span>
      <button
        type="button"
        onClick={() => {
          localStorage.setItem('cookie-notice', 'closed')
          setShow(false)
        }}
      >
        OK
      </button>
    </div>
  )
}
