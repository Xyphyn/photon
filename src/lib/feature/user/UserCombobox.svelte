<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import type { Person } from '#lib/api/types/index.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import Avatar from '#lib/ui/generic/Avatar.svelte'
  import type { ComboboxProps } from '#lib/ui/shared/forms/Combobox.svelte'
  import Combobox from '#lib/ui/shared/forms/Combobox.svelte'

  interface Props extends Omit<ComboboxProps<Person>, 'search' | 'itemLabel' | 'itemKey'> {
    instance?: string
    hideOwnUser?: boolean
  }

  let {
    value = $bindable(),
    query = $bindable(),
    instance,
    hideOwnUser = false,
    ...rest
  }: Props = $props()

  async function search(query: string) {
    const users = (
      await client({ instanceURL: instance }).search({
        search_term: query || ' ',
        type_: 'users',
        limit: 20,
      })
    ).persons.map((c) => c.person)

    if (hideOwnUser) {
      const myself = profile.current.user?.local_user_view.person.id
      return users.filter((c) => c.id != myself)
    }

    return users
  }
</script>

<Combobox
  {...rest}
  bind:value
  {search}
  itemLabel={(person: Person) => person.display_name ?? person.name}
  itemKey={(person) => person.id.toString()}
>
  {#snippet selectedSnippet({ item })}
    <Avatar url={item.avatar} alt={item.name} width={20} class="shrink-0 mr-2" />
    <span class="font-medium truncate">{item.display_name ?? item.name}</span>
    <span class="text-xs text-slate-500 dark:text-zinc-400 truncate shrink-0">
      @{new URL(item.ap_id).hostname}
    </span>
  {/snippet}

  {#snippet itemSnippet({ item })}
    <div class="flex flex-row items-center gap-2 min-w-0 flex-1">
      <Avatar url={item.avatar} alt={item.name} width={24} class="shrink-0" />
      <div class="min-w-0 flex-1">
        <div class="font-medium truncate">{item.display_name ?? item.name}</div>
        <div class="text-xs text-slate-600 dark:text-zinc-400 truncate">
          {item.name}@{new URL(item.ap_id).hostname}
        </div>
      </div>
    </div>
  {/snippet}
</Combobox>
