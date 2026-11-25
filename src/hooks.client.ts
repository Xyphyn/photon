import type { HandleClientError } from '@sveltejs/kit/hooks'

export const handleError: HandleClientError = ({ kind, error }) => {
  if (kind !== 'unknown') return

  return {
    message: error as string,
  }
}
