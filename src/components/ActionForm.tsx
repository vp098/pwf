'use client'

import { startTransition, useActionState, type ReactNode } from 'react'
import type { Result } from '@/app/(app)/actions'

export function ActionForm({
  action, children, submit, className,
}: {
  action: (state: Result, form: FormData) => Promise<Result>
  children: ReactNode
  submit: string
  className?: string
}) {
  const [state, run, pending] = useActionState(action, null)
  return (
    // onSubmit instead of `action` so that a failed save does not clear what was typed.
    <form
      className={className ?? 'stack'}
      action={run}
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        startTransition(() => run(data))
      }}
    >
      {children}
      {state && (
        <p role="status" className={state.ok ? 'notice ok' : 'notice bad'}>
          {state.message}
        </p>
      )}
      <button className="button" disabled={pending}>
        {pending ? 'Working…' : submit}
      </button>
    </form>
  )
}
