<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { settings } from '#lib/app/settings.svelte.ts'
  import { searchParam } from '#lib/app/util.svelte.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.ts'
  import CommunityCombobox from '#lib/feature/community/CommunityCombobox.svelte'
  import CommunityLink from '#lib/feature/community/CommunityLink.svelte'
  import { Listing } from '#lib/feature/feeds/listing.svelte.ts'
  import { postLink } from '#lib/feature/post/index.ts'
  import UserCombobox from '#lib/feature/user/UserCombobox.svelte'
  import UserLink from '#lib/feature/user/UserLink.svelte'
  import Fixate from '#lib/ui/generic/Fixate.svelte'
  import Placeholder from '#lib/ui/info/Placeholder.svelte'
  import { Header, Pageination } from '#lib/ui/layout/index.ts'
  import { browser } from '$app/env'
  import { goto } from '$app/navigation'
  import { page } from '$app/state'
  import { Button, Option, Select, Spinner } from 'mono-svelte'
  import {
    Bars3BottomRight,
    Icon,
    MagnifyingGlass,
    ViewColumns,
    XMark,
  } from 'svelte-hero-icons/dist'
  import ModlogItemCard from './item/ModlogItemCard.svelte'
  import ModlogItemTable from './item/ModlogItemTable.svelte'

  let { data } = $props()
  let listing = $derived(new Listing(data.modlog, (i) => i))
  let params = $derived(data.params)
  let selected = $derived(proxify(data.selected))

  let view = $state(
    `${
      (settings.modlogCardView ?? browser)
        ? !window.matchMedia('(min-width: 1600px)').matches
        : false
    }`,
  )

  $effect(() => {
    settings.modlogCardView = view == 'true' ? true : view == 'false' ? false : undefined
  })

  function updateFilter(key: string, value?: number) {
    const url = new URL(page.url.href)
    if (value !== undefined) {
      url.searchParams.set(key, value.toString())
    } else {
      url.searchParams.delete(key)
    }
    url.searchParams.delete('page')
    url.searchParams.delete('cursor')
    goto(url)
  }

  function clearFilters() {
    const url = new URL(page.url.href)
    for (const key of ['user', 'mod_id', 'community', 'instance', 'page', 'cursor']) {
      url.searchParams.delete(key)
    }
    goto(url)
  }
</script>

<svelte:head>
  <title>{$t('routes.modlog.title')}</title>
</svelte:head>

<div class="flex flex-col gap-4">
  <Header pageHeader>
    {$t('routes.modlog.title')}
    {#snippet extended()}
      <span class="font-medium text-lg">{$t('routes.modlog.filters')}</span>
      <ul class="font-normal flex flex-col gap-2 mt-2">
        {#if selected.community}
          <li>
            <div class="text-sm text-slate-600 dark:text-zinc-400">
              {$t('form.post.community')}
            </div>
            <CommunityLink community={selected.community} />
          </li>
        {/if}
        {#if selected.user}
          <li>
            <div class="text-sm text-slate-600 dark:text-zinc-400">
              {$t('routes.admin.applications.user')}
            </div>
            <UserLink class="inline" user={selected.user} />
          </li>
        {/if}
        {#if selected.moderator}
          <li>
            <div class="text-sm text-slate-600 dark:text-zinc-400">
              <!--TODO add translation key-->
              Moderator
            </div>
            <UserLink class="inline" user={selected.moderator} />
          </li>
        {/if}
        {#if data.params.post}
          <li>
            <div class="text-sm text-slate-600 dark:text-zinc-400">
              {$t('nav.create.post')}
            </div>
            {#await client().getPost({ id: data.params.post })}
              <Spinner width={24} />
            {:then post}
              <a class="hover:underline block" href={postLink(post.post_view.post)}>
                {post.post_view.post.name}
              </a>
            {/await}
          </li>
        {/if}
        {#if data.params.comment}
          <li>
            <div class="text-sm text-slate-600 dark:text-zinc-400">
              {$t('moderation.removeSubmission.comment')}
            </div>
            {#await client().getComment({ id: data.params.comment })}
              <Spinner width={24} />
            {:then comment}
              <a class="hover:underline block" href="/comment/{data.params.comment}">
                {comment.comment_view.comment.content.slice(1, 200)}...
              </a>
            {/await}
          </li>
        {/if}
      </ul>
    {/snippet}
  </Header>
  <div class="flex flex-row flex-wrap gap-2">
    <Select
      value={params.type}
      onchange={(v) => searchParam(page.url, 'type', v!, 'page')}
      class="w-48"
    >
      {#snippet customLabel()}
        <span class="flex gap-1 items-center">
          <Icon src={Bars3BottomRight} size="15" mini />
          Type
        </span>
      {/snippet}
      <Option value="all">All</Option>
      <Option value="mod_remove_post">Remove post</Option>
      <Option value="mod_lock_post">Lock post</Option>
      <Option value="mod_feature_post">Feature post</Option>
      <Option value="mod_remove_comment">Remove comment</Option>
      <Option value="admin_remove_community">Remove community</Option>
      <Option value="mod_ban_from_community">Ban from community</Option>
      <Option value="mod_add_to_community">Add moderator</Option>
      <Option value="admin_add">Add admin</Option>
      <Option value="admin_ban">Ban admin</Option>
      <Option value="admin_purge_person">Purge user</Option>
      <Option value="admin_purge_community">Purge community</Option>
      <Option value="admin_purge_post">Purge post</Option>
      <Option value="admin_purge_comment">Purge comment</Option>
    </Select>

    <Select value={view} onchange={(v) => (view = v!)} class="w-36">
      {#snippet customLabel()}
        <span class="flex gap-1 items-center">
          <Icon src={ViewColumns} size="15" mini />
          View
        </span>
      {/snippet}
      <Option value="false">Table</Option>
      <Option value="true">Cards</Option>
      <Option value="undefined">Default</Option>
    </Select>
  </div>
  <div class="flex flex-col md:flex-row md:items-end gap-2 w-full">
    <CommunityCombobox
      placeholder="Filter by community"
      label="Community"
      bind:value={selected.community}
      onchange={(e) => updateFilter('community', e?.id)}
      class="flex-1"
    />
    <UserCombobox
      instance={page.url.searchParams.get('instance') || undefined}
      placeholder="Filter by user"
      label="User"
      bind:value={selected.user}
      onchange={(e) => updateFilter('user', e?.id)}
      class="flex-1"
    />
    {#if profile.isAdmin}
      <UserCombobox
        placeholder="Filter by moderator"
        label="Moderator"
        bind:value={selected.moderator}
        onchange={(e) => updateFilter('mod_id', e?.id)}
        class="flex-1"
      />
    {/if}
    <Button
      onclick={clearFilters}
      size="custom"
      class="self-end shrink-0 h-8.5 aspect-square"
      title="Clear filters"
    >
      <Icon src={XMark} size="16" mini />
    </Button>
  </div>
  {#if listing.items.length > 0}
    {#if settings.modlogCardView ?? !window.matchMedia('(min-width: 1600px)').matches}
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        {#each listing.items as modlog (modlog)}
          <ModlogItemCard item={modlog} />
        {/each}
      </div>
    {:else}
      <div style="width:100%; overflow-x: auto;" class="table-container">
        <table class="table overflow-x-auto table-fixed relative w-full min-w-2xl">
          <colgroup>
            <col style="width: 10.6%;" />
            <col style="width: 16.6%;" />
            <col style="width: 16.6%;" />
            <col style="width: 16.6%;" />
            <col style="width: 16.6%;" />
            <col style="width: 16.6%;" />
          </colgroup>
          <thead class="text-left">
            <tr class="rounded-t-lg overflow-hidden">
              <th>Time</th>
              <th>Moderator</th>
              <th>Location</th>
              <th>Action</th>
              <th>Reason</th>
              <th align="right">Content</th>
            </tr>
          </thead>
          <tbody class="text-sm divide-y divide-slate-200 dark:divide-zinc-800">
            {#each listing.items as modlog (modlog)}
              <ModlogItemTable item={modlog} />
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  {:else}
    <Placeholder
      title="No results"
      description="There are no mod logs with that filter. Try refining your search."
      icon={MagnifyingGlass}
    />
  {/if}
</div>
{#if params.next != null || params.prev != null}
  <Fixate placement="bottom">
    <Pageination
      cursor={{
        back: params.prev,
        next: params.next,
      }}
      hasMore={params.next != null}
      href={(cursor) => `?cursor=${cursor}`}
    />
  </Fixate>
{/if}

<style>
  @reference '../../app.css';

  .table-container {
    border: 1px solid var(--color-slate-200);
    background-color: white;
    border-radius: var(--radius-2xl);

    @variant dark {
      background-color: var(--color-zinc-950);
      border: 1px solid var(--color-zinc-800);
    }
  }

  .table {
    table-layout: fixed !important;

    thead {
      tr {
        th {
          padding: calc(var(--spacing) * 3);
          border-bottom: 1px solid var(--color-slate-200);
          font-weight: var(--font-weight-medium);
          font-size: var(--text-sm);
          background-color: var(--color-slate-25);

          @variant dark {
            background-color: var(--color-zinc-900);
            border-bottom: 1px solid var(--color-zinc-800);
          }
        }
      }
    }
  }

  .table tbody {
    font-size: var(--text-xs);
    :global(tr td) {
      padding: calc(var(--spacing) * 1) calc(var(--spacing) * 3);
    }
  }
</style>
