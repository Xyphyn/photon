import { LINKED_INSTANCE_URL } from '$lib/app/instance.svelte'
import { redirect } from '@sveltejs/kit'

export const load = () => {
  if (LINKED_INSTANCE_URL) {
    // The variable may hold a full URL, whose slashes would not match the route.
    const instance = LINKED_INSTANCE_URL.replace(/^https:\/\//i, '').replace(
      /\/+$/,
      '',
    )

    redirect(302, `/signup/${encodeURIComponent(instance)}`)
  }
}
