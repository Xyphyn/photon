<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import type { Community } from '#lib/api/types/index.ts'
  import Avatar from '#lib/ui/generic/Avatar.svelte'
  import type { ComboboxProps } from '#lib/ui/shared/forms/Combobox.svelte'
  import Combobox from '#lib/ui/shared/forms/Combobox.svelte'

  interface Props extends Omit<ComboboxProps<Community>, 'search' | 'itemLabel' | 'itemKey'> {
    instance?: string
  }

  let { value = $bindable(), query = $bindable(), instance, ...rest }: Props = $props()

  async function search(query: string) {
    return (
      await client({ instanceURL: instance }).listCommunities({
        search_term: query,
        limit: 20,
        sort: 'active_monthly',
      })
    ).items.map((c) => c.community)
  }
</script>

<Combobox
  {...rest}
  bind:value
  {search}
  itemLabel={(community: Community) => community.title ?? community.name}
  itemKey={(community) => community.id.toString()}
>
  {#snippet selectedSnippet({ item })}
    <Avatar url={item.icon} alt={item.name} width={20} circle={false} class="shrink-0 mr-2" />
    <span class="font-medium truncate">{item.title ?? item.name}</span>
    <span class="text-xs text-slate-500 dark:text-zinc-400 truncate shrink-0">
      @{new URL(item.ap_id).hostname}
    </span>
  {/snippet}

  {#snippet itemSnippet({ item })}
    <div class="flex flex-row items-center gap-2 min-w-0 flex-1">
      <Avatar url={item.icon} alt={item.name} width={24} circle={false} class="shrink-0" />
      <div class="min-w-0 flex-1">
        <div class="font-medium truncate">{item.title ?? item.name}</div>
        <div class="text-xs text-slate-600 dark:text-zinc-400 truncate">
          {new URL(item.ap_id).hostname}
        </div>
      </div>
    </div>
  {/snippet}
</Combobox>
