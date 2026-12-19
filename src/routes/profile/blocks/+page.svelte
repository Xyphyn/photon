<script lang="ts">
  import { t } from '#lib/app/i18n/index.ts'
  import { Header } from '#lib/ui/layout/index.ts'
  import type { PageProps } from './$types'
  import BlockedCommunitiesSection from './BlockedCommunitiesSection.svelte'
  import BlockedInstancesSection from './BlockedInstancesSection.svelte'
  import BlockedKeywordsSection from './BlockedKeywordsSection.svelte'
  import BlockedUsersSection from './BlockedUsersSection.svelte'

  let { data }: PageProps = $props()
</script>

<Header pageHeader>{$t('routes.profile.blocks.title')}</Header>

<div class="flex flex-col gap-4">
  <BlockedUsersSection users={data.person_blocks ?? []} />
  <BlockedCommunitiesSection communities={data.community_blocks ?? []} />
  <BlockedInstancesSection
    communityBlocks={data.instance_communities_blocks ?? []}
    personBlocks={data.instance_persons_blocks ?? []}
  />
  <BlockedKeywordsSection keywords={data.keyword_blocks ?? []} />
</div>
