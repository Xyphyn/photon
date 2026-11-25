import { LINKED_INSTANCE_URL } from '#lib/app/instance.svelte.ts'
import { error } from '@sveltejs/kit'

export function load() {
  if (LINKED_INSTANCE_URL) error(404)
}
