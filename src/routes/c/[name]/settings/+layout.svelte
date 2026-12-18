<script lang="ts">
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { communityLink } from '#lib/app/util.svelte.ts'
  import { repos } from '#lib/feature/feeds/repo.svelte.ts'
  import { Tabs } from '#lib/ui/layout/index.ts'
  import { Note } from 'mono-svelte'
  import type { LayoutProps } from './$types'

  let { data, children }: LayoutProps = $props()

  let community = $derived(repos.communities.get(data.community.community_view))
  let link = $derived(communityLink(community.community))
  let canManage = $derived(profile.isMod(community.community) || profile.isAdmin)
</script>

<svelte:head>
  <title>
    {community.community.title ?? community.community.name} — {$t(
      'routes.community.settings.settings',
    )}
  </title>

  <meta name="og:title" content={community.community.title ?? community.community.name} />
  {#if community.community.summary}
    <meta name="og:description" content={community.community.summary} />
  {/if}
</svelte:head>

<Tabs
  routes={[
    {
      href: `${link}/settings`,
      name: $t('routes.community.settings.settings'),
    },
    {
      href: `${link}/settings/team`,
      name: $t('routes.community.settings.team'),
    },
  ]}
/>

<div class="flex flex-col gap-4 h-full">
  {#if !canManage}
    <Note content={$t('routes.community.settings.notModWarning')} />
  {/if}
  {@render children()}
</div>
