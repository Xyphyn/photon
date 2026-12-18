<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import type { ListingType, Person } from '#lib/api/types/index.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import Avatar from '#lib/ui/generic/Avatar.svelte'
  import { MenuButton, Search } from 'mono-svelte'
  import { Icon, XCircle } from 'svelte-hero-icons/dist'
  import { fly } from 'svelte/transition'

  interface Props {
    q?: string
    selected?: Person | undefined
    instance?: string | undefined
    listing_type?: ListingType
    showWhenEmpty?: boolean
    hideOwnUser?: boolean
    placeholder?: string
    label?: string
    onselect?: (e?: Person) => void
  }

  let {
    q = $bindable(''),
    selected = $bindable(undefined),
    instance = undefined,
    showWhenEmpty = false,
    hideOwnUser = false,
    label,
    onselect,
    ...rest
  }: Props = $props()
</script>

<Search
  search={async (q) => {
    const users = (
      await client({ instanceURL: instance }).search({
        search_term: q || ' ',
        type_: 'users',
        limit: 20,
      })
    ).persons.map((c) => c.person)

    if (hideOwnUser) {
      const myself = profile.current.user?.local_user_view.person.id
      return users.filter((c) => c.id != myself)
    }
    return users
  }}
  extractName={(c) => `${c.name}@${new URL(c.ap_id).hostname}`}
  bind:query={q}
  bind:selected
  {label}
  {onselect}
  {...rest}
>
  {#snippet noresults()}
    <div class="w-full h-full">
      {#if showWhenEmpty}
        <MenuButton
          onclick={() => {
            selected = undefined
            onselect?.(undefined)
          }}
        >
          <Icon src={XCircle} size="16" mini />
          <div class="flex flex-col text-left">
            <span>None</span>
          </div>
        </MenuButton>
      {:else}
        <span class="mx-auto my-auto">No results.</span>
      {/if}
    </div>
  {/snippet}
  {#snippet children({ item, select })}
    <div in:fly|global={{ y: -4, opacity: 0 }}>
      <MenuButton onclick={() => select(item)}>
        <Avatar url={item.avatar} alt={item.name} width={24} />
        <div class="flex flex-col text-left">
          <span>{item.name}</span>
          <span class="text-xs opacity-80">
            {new URL(item.ap_id).hostname}
          </span>
        </div>
      </MenuButton>
    </div>
  {/snippet}
</Search>
