import type { HandleServerError } from '@sveltejs/kit/hooks'

export const handleError: HandleServerError = async ({ kind, error, event }) => {
  if (kind === 'app') return
  if (kind === 'framework' && error.status === 404) return

  const status = kind === 'unknown' ? 500 : error.status
  const message = kind === 'unknown' ? 'Internal Error' : error.message

  console.error(`An error was captured:`)
  console.error(error)
  console.error(`Event:`, event)
  console.error(`Status:`, status)
  console.error(`Message:`, message)
}
