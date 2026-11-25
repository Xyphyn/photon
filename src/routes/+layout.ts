import { browser } from '$app/env'
import { PUBLIC_SSR_ENABLED } from '$app/env/public'
import { aliases, loadTranslations } from '#lib/app/i18n/index.ts'
import { settings } from '#lib/app/settings.svelte.ts'

export const ssr = PUBLIC_SSR_ENABLED?.toLowerCase() == 'true'

export async function load() {
  if (browser) {
    const initLocale = settings.language ?? navigator?.language ?? 'en'

    console.log(`Loading locale ${aliases.get(initLocale) ?? initLocale}`)

    await loadTranslations(aliases.get(initLocale) ?? initLocale)
  }

  return
}
