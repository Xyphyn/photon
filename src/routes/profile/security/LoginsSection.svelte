<script lang="ts">
  import type { LoginToken } from '#lib/api/types/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import Placeholder from '#lib/ui/info/Placeholder.svelte'
  import { CommonList } from '#lib/ui/layout/index.ts'
  import { publishedToDate } from '#lib/ui/util/date.ts'
  import RelativeDate from 'mono-svelte/util/RelativeDate.svelte'
  import { ComputerDesktop } from 'svelte-hero-icons/dist'
  import { UAParser } from 'ua-parser-js'

  interface Props {
    logins: LoginToken[]
  }

  let { logins }: Props = $props()

  function formatDevice(userAgent?: string) {
    if (!userAgent) {
      return {
        primary: $t('routes.profile.security.unknownDevice'),
        secondary: undefined,
      }
    }

    const ua = new UAParser(userAgent).getResult()
    const os = [ua.os.name, ua.os.version].filter(Boolean).join(' ')
    const browser = [ua.browser.name, ua.browser.major].filter(Boolean).join(' ')

    if (os || browser) {
      return {
        primary: os || browser,
        secondary: os && browser ? browser : undefined,
      }
    }

    return {
      primary: userAgent,
      secondary: undefined,
    }
  }
</script>

<FormSection
  title={$t('routes.profile.logins')}
  description={$t('routes.profile.security.loginsDescription')}
>
  {#if logins.length === 0}
    <Placeholder icon={ComputerDesktop} title={$t('routes.profile.security.noLogins')} />
  {:else}
    <div class="max-h-96 overflow-auto">
      <CommonList animate={false} items={logins}>
        {#snippet item(token)}
          {@const device = formatDevice(token.user_agent)}
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
            <div class="min-w-0 flex-1" title={token.user_agent}>
              <div class="font-medium truncate">{device.primary}</div>
              {#if device.secondary}
                <div class="text-xs text-slate-500 dark:text-zinc-400 truncate">
                  {device.secondary}
                </div>
              {/if}
            </div>
            <div class="flex items-center justify-between sm:justify-end gap-4 shrink-0 text-sm">
              {#if token.ip}
                <span class="font-mono text-xs text-slate-500 dark:text-zinc-400">
                  {token.ip}
                </span>
              {/if}
              <span class="text-xs text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                <RelativeDate date={publishedToDate(token.published_at)} />
              </span>
            </div>
          </div>
        {/snippet}
      </CommonList>
    </div>
  {/if}
</FormSection>
