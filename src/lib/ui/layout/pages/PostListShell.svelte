<script lang="ts">
  import { browser } from '$app/env'
  import { page } from '$app/state'
  import type { GetPosts, ListingType, PostSortType, PostView } from '#lib/api/types/index.ts'
  import { settings } from '#lib/app/settings.svelte.ts'
  import { Listing } from '#lib/feature/feeds/listing.svelte.ts'
  import { repos } from '#lib/feature/feeds/repo.svelte.ts'
  import Location from '#lib/feature/filter/Location.svelte'
  import Sort from '#lib/feature/filter/Sort.svelte'
  import ViewSelect from '#lib/feature/filter/ViewSelect.svelte'
  import PostFeed from '#lib/feature/post/feed/PostFeed.svelte'
  import VirtualFeed from '#lib/feature/post/feed/VirtualFeed.svelte'
  import { Button } from 'mono-svelte'
  import type { Snippet } from 'svelte'
  import { ArrowRight, Icon } from 'svelte-hero-icons/dist'
  import { Header, Pageination } from '..'

  interface Props {
    posts: PostView[]
    cursor?: string
    params: {
      location?: ListingType
      sort?: PostSortType
    }
    title?: string
    extended?: Snippet
    getParams: GetPosts
    client: {
      lastSeen?: number
      itemHeights?: (number | null)[]
    }
    header?: boolean
  }

  let {
    params,
    posts = $bindable(),
    cursor = $bindable(),
    title,
    extended: passedExtended,
    getParams = $bindable(),
    client = $bindable(),
    header = true,
  }: Props = $props()

  let listing = $state(new Listing(posts, (p) => repos.posts.get(p)))

  $effect(() => {
    if (filters.sort) settings.defaultSort.sort = filters.sort
  })

  let filters = $derived({
    location: params.location,
    sort: params.sort,
  })

  const FeedComponent = $derived(
    settings.infiniteScroll && browser && !settings.posts.noVirtualize ? VirtualFeed : PostFeed,
  )
</script>

<div class="flex flex-col gap-2 max-w-full w-full min-w-0">
  {#if header}
    <Header pageHeader>
      {#if title}
        {title}
      {/if}
      {#snippet extended()}
        {@render passedExtended?.()}
        <form class="" method="get" action={page.url.pathname}>
          <div class="flex flex-row gap-2">
            {#if filters.location}
              <Location name="type" navigate selected={filters.location} />
            {/if}
            {#if filters.sort}
              <Sort placement="bottom" name="sort" navigate selected={filters.sort} />
            {/if}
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
  {/if}

  <FeedComponent
    posts={listing.items}
    bind:lastSeen={() => client.lastSeen ?? 0, (v) => (client.lastSeen = v)}
    bind:params={getParams}
    onLoadMore={(items) => posts.push(...items)}
    bind:virtualList={
      () => ({ itemHeights: client.itemHeights ?? [] }),
      (v) => {
        if (v) client.itemHeights = v.itemHeights
      }
    }
  />
  <svelte:element
    this={settings.infiniteScroll && !settings.posts.noVirtualize ? 'noscript' : 'div'}
    class="mt-auto flex flex-col"
  >
    <Pageination
      cursor={{ next: cursor }}
      href={(page) => (typeof page == 'number' ? `?page=${page}` : `?cursor=${page}`)}
      back={false}
    />
  </svelte:element>
</div>
