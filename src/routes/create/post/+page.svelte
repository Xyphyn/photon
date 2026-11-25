<script lang="ts">
  import { goto } from '$app/navigation'
  import { page } from '$app/state'
  import type { CommunityView } from '#lib/api/types/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { getSessionStorage, setSessionStorage } from '#lib/app/session.ts'
  import PostForm from '#lib/feature/post/form/PostForm.svelte'
  import { PostFormState, type PostFormInit } from '#lib/feature/post/form/post-form.svelte.ts'
  import { postLink } from '#lib/feature/post/post-helpers.ts'
  import { onDestroy } from 'svelte'

  let community = getSessionStorage('lastSeenCommunity') as CommunityView | undefined

  onDestroy(() => {
    setSessionStorage('lastSeenCommunity', undefined)
  })

  let crosspost = $derived.by<PostFormInit>(() => {
    const crosspostParam = page.url.searchParams.get('crosspost')
    try {
      return crosspostParam ? JSON.parse(crosspostParam || '{}') : undefined
    } catch {
      return undefined
    }
  })
</script>

<svelte:head>
  <title>{$t('form.post.create')}</title>
</svelte:head>

<PostForm
  init={crosspost
    ? new PostFormState(crosspost)
    : community
      ? new PostFormState({ community: community?.community })
      : undefined}
  onsubmit={(post) => goto(postLink(post.post))}
>
  {#snippet title()}{/snippet}
</PostForm>
