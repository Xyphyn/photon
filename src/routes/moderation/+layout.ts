import { profile } from '#lib/app/auth/index.ts'
import { error } from '@sveltejs/kit'

export function load() {
  if (!profile.current.jwt) error(401)
}
