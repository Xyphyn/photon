import { photonify } from '#lib/app/markdown/renderers/plugins.ts'
import { redirect } from '@sveltejs/kit'

export async function load({ url }) {
  const link = url.searchParams.get('localize')

  if (link) {
    const localized = photonify(link)
    if (localized) redirect(302, localized)
    else redirect(302, link, { external: true })
  }
}
