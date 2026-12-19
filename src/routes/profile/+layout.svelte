<script lang="ts">
  import { t } from '#lib/app/i18n/index.ts'
  import { Tabs } from '#lib/ui/layout/index.ts'

  let { children } = $props()

  let routes = $derived([
    {
      href: '/profile/user',
      name: $t('routes.profile.submissions'),
    },
    {
      href: '/profile/settings',
      name: $t('routes.profile.edit'),
    },
    {
      href: '/profile/blocks',
      name: $t('routes.profile.blocks.title'),
    },
    {
      href: '/profile/security',
      name: $t('routes.profile.security.title'),
    },
    {
      href: '/profile/media',
      name: $t('routes.profile.media.title'),
    },
  ])
</script>

<svelte:head>
  <title>{$t('profile.profile')}</title>
</svelte:head>

<Tabs {routes} />
<div class="flex flex-col gap-4 h-full">
  {@render children?.()}
</div>
