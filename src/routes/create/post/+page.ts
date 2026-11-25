import { profile } from '#lib/app/auth/index.ts'
import { redirect } from '@sveltejs/kit'

export const load = () => {
  if (!profile.current.jwt) redirect(302, '/login')
}
