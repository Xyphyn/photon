<script lang="ts">
  import { site } from '#lib/api/client.svelte.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { Badge, Menu, MenuButton } from 'mono-svelte'
  import { Icon, Plus, XMark } from 'svelte-hero-icons/dist'
  import type { ClassValue } from 'svelte/elements'

  interface Props {
    value?: number[]
    onchange?: (value: number[]) => void
    disabled?: boolean
    emptyText?: string
    class?: ClassValue
  }

  let {
    value = $bindable<number[]>([]),
    onchange,
    disabled = false,
    emptyText,
    class: clazz,
  }: Props = $props()

  let allLanguages = $derived(site.data?.all_languages ?? [])
  let languageMap = $derived(new Map(allLanguages.map((l) => [l.id, l])))
  let available = $derived(allLanguages.filter((l) => !value.includes(l.id)))

  function add(id: number) {
    if (disabled) return
    const next = [...value, id]
    value = next
    onchange?.(next)
  }

  function remove(id: number) {
    if (disabled) return
    const next = value.filter((x) => x !== id)
    value = next
    onchange?.(next)
  }
</script>

{#if site.data}
  <div class={['flex gap-2 flex-wrap flex-row items-center', clazz]}>
    {#if available.length > 0}
      <Menu class="gap-px">
        {#snippet target(attachment)}
          <button {@attach attachment} type="button" class="cursor-pointer" {disabled}>
            <Badge color="blue-subtle">
              <Icon src={Plus} micro size="14" />
              {$t('common.add')}
            </Badge>
          </button>
        {/snippet}
        {#each available as language (language.id)}
          <MenuButton class="min-h-4 py-0" onclick={() => add(language.id)}>
            {language.name}
          </MenuButton>
        {/each}
      </Menu>
    {/if}
    {#each value as languageId (languageId)}
      {@const language = languageMap.get(languageId)}
      <button
        type="button"
        {disabled}
        class="hover:brightness-125 transition-all"
        onclick={() => remove(languageId)}
      >
        <Badge class="cursor-pointer">
          {language?.name}
          <Icon src={XMark} micro size="12" />
        </Badge>
      </button>
    {:else}
      {#if emptyText}
        <span class="text-xs text-slate-500 dark:text-zinc-400">
          {emptyText}
        </span>
      {/if}
    {/each}
  </div>
{/if}
