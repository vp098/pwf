import { unstable_isUnrecognizedActionError, unstable_rethrow } from 'next/navigation'

/** Why a call to the server failed, in words for the person using the editor. */
export const actionProblem = (error: unknown): string => {
  unstable_rethrow(error) // let redirects through
  console.error(error)
  // A tab opened before a new deployment calls actions that no longer exist.
  if (unstable_isUnrecognizedActionError(error))
    return 'The app was updated after you opened this page. Copy any unsaved text, reload the page and try again.'
  return 'Could not reach the server. Check your connection, reload the page and try again.'
}
