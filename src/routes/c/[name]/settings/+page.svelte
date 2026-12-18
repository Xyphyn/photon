<script lang="ts">
  import { t } from '#lib/app/i18n/index.ts'
  import CommunityForm from '#lib/feature/community/CommunityForm.svelte'
  import { repos } from '#lib/feature/feeds/repo.svelte.ts'
  import { Header } from '#lib/ui/layout/index.ts'
  import type { PageProps } from './$types'

  let { data }: PageProps = $props()

  let community = $derived(repos.communities.get(data.community.community_view))
  let languages = $derived(data.community.discussion_languages)
</script>

<Header pageHeader>{$t('routes.community.settings.settings')}</Header>
<CommunityForm {community} {languages}>
  {#snippet formtitle()}{/snippet}
</CommunityForm>
