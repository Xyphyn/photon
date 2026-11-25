<script lang="ts">
  import { browser } from '$app/env'
  import { page } from '$app/state'
  import { site } from '#lib/api/client.svelte.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { LINKED_INSTANCE_URL } from '#lib/app/instance.svelte.ts'
  import { settings } from '#lib/app/settings.svelte.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.ts'
  import { Listing } from '#lib/feature/feeds/listing.svelte.ts'
  import { repos } from '#lib/feature/feeds/repo.svelte.ts'
  import Location from '#lib/feature/filter/Location.svelte'
  import Sort from '#lib/feature/filter/Sort.svelte'
  import ViewSelect from '#lib/feature/filter/ViewSelect.svelte'
  import PostFeed from '#lib/feature/post/feed/PostFeed.svelte'
  import VirtualFeed from '#lib/feature/post/feed/VirtualFeed.svelte'
  import type { PostModel } from '#lib/feature/post/post-model.svelte.ts'
  import Skeleton from '#lib/ui/generic/Skeleton.svelte'
  import { Header, Pageination } from '#lib/ui/layout/index.ts'
  import type { PostView } from 'lemmy-js-client'
  import { Button } from 'mono-svelte'
  import { ArrowRight, Icon } from 'svelte-hero-icons/dist'

  let { data = $bindable() } = $props()
  let listing = new Listing<PostModel, PostView>(
    data.feed instanceof Promise ? [] : data.feed.items,
    (p) => repos.posts.get(p),
  )
  let params = $derived(proxify(data.params))

  $effect.pre(() => {
    if (data.feed instanceof Promise) {
      data.feed.then((feed) => (listing.items = feed.items.map(listing.from)))
    }
  })

  $effect(() => {
    if (params.sort) settings.defaultSort.sort = params.sort
    if (params.type_) settings.defaultSort.feed = params.type_
  })

  const FeedComponent = $derived(
    settings.infiniteScroll && browser && !settings.posts.noVirtualize ? VirtualFeed : PostFeed,
  )
</script>

<svelte:head>
  <title>
    {LINKED_INSTANCE_URL && site.data ? site.data.site_view.site.name : 'Photon'}
  </title>
</svelte:head>

<Header pageHeader>
  {$t('routes.frontpage.title')}
  {#snippet extended()}
    <form class="contents" method="get" action={page.url.pathname}>
      <div class="flex flex-row gap-2 max-w-full flex-wrap">
        <Location name="type" navigate selected={params.type_} />
        <Sort
          placement="bottom"
          name="sort"
          navigate
          selected={params.sort}
          period={params.period}
        />
        <ViewSelect placement="bottom" />

        <noscript>
          <Button class="self-end h-8.5 aspect-square" size="custom" submit>
            <Icon src={ArrowRight} size="16" micro />
          </Button>
        </noscript>
      </div>
    </form>
  {/snippet}
</Header>

{#await data.feed}
  <div class="space-y-4">
    {#each new Array(5) as _, index}{_}
      <div
        class="animate-pop-in"
        style="animation-delay: {index * 50}ms; opacity: 0; width: {(1 / ((index + 1) % 3)) * 100}%"
      >
        <Skeleton />
      </div>
    {/each}
  </div>
{:then feed}
  <FeedComponent
    bind:posts={listing.items}
    bind:lastSeen={() => feed.client.lastSeen ?? 0, (v) => (feed.client.lastSeen = v)}
    bind:params={feed.params}
    onLoadMore={(items) => feed.items.push(...items)}
    bind:virtualList={
      () => ({ itemHeights: feed.client.itemHeights ?? [] }),
      (v) => {
        if (v) feed.client.itemHeights = v.itemHeights
      }
    }
  />
  <svelte:element
    this={settings.infiniteScroll && !settings.posts.noVirtualize ? 'noscript' : 'div'}
  >
    <Pageination
      cursor={{ next: feed.next_page }}
      href={(page) => (typeof page == 'number' ? `?page=${page}` : `?cursor=${page}`)}
      back={false}
    />
  </svelte:element>
{/await}
