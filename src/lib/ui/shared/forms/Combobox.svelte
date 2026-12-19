<script lang="ts" module>
  import type { Snippet } from 'svelte'
  import type { IconSource } from 'svelte-hero-icons/dist'
  import type { ClassValue } from 'svelte/elements'
  import type { TextInputProps } from './TextInput.svelte'

  interface Props<T> extends Omit<TextInputProps, 'value' | 'onchange' | 'class'> {
    value?: T
    query?: string
    search: (query: string) => Promise<T[]> | T[]
    itemLabel: (item: T) => string
    itemKey: (item: T) => string
    name?: string
    label?: string
    clearable?: boolean
    debounceMs?: number
    icon?: IconSource
    itemSnippet?: Snippet<[{ item: T; active: boolean; selected: boolean }]>
    selectedSnippet?: Snippet<[{ item: T }]>
    onchange?: (item: T | undefined) => void
    class?: ClassValue
  }

  export type { Props as ComboboxProps }
</script>

<script lang="ts" generics="T">
  import { t } from '#lib/app/i18n/index.ts'
  import { tick } from 'svelte'
  import {
    CheckCircle,
    Icon,
    MagnifyingGlass,
    QuestionMarkCircle,
    XMark,
  } from 'svelte-hero-icons/dist'
  import { expoOut } from 'svelte/easing'
  import { fly } from 'svelte/transition'
  import Spinner from '../loader/Spinner.svelte'
  import Material from '../materials/Material.svelte'
  import MenuButton from '../popover/MenuButton.svelte'
  import Popover from '../popover/Popover.svelte'
  import { debounce } from '../util/time'
  import Label from './Label.svelte'
  import TextInput, { sizeClass } from './TextInput.svelte'

  let {
    value = $bindable<T | undefined>(undefined),
    query = $bindable(''),
    search,
    itemLabel,
    itemKey,
    itemSnippet,
    selectedSnippet,
    name,
    label,
    required = false,
    disabled = false,
    clearable = true,
    size = 'md',
    icon = MagnifyingGlass,
    debounceMs = 250,
    onchange,
    class: clazz,
    ...rest
  }: Props<T> = $props()

  let open = $state(false)
  let editing = $state(false)
  let loading = $state(false)
  let items = $state<T[]>([])
  let id = $props.id()
  let activeIndex = $state(-1)
  let inputEl = $state<HTMLInputElement>()
  let requestId = 0

  const selectedItem = $derived(value !== undefined ? itemKey(value) : undefined)
  const showingSelected = $derived(value !== undefined && !editing)

  const runSearch = $derived(
    debounce(async (q: string, runId: number) => {
      try {
        const results = await search(q)
        if (runId !== requestId) return
        items = results
        activeIndex = results.length > 0 ? 0 : -1
      } finally {
        if (runId === requestId) loading = false
      }
    }, debounceMs),
  )

  function oninput() {
    open = true
    loading = true
    runSearch(query, ++requestId)
  }

  function selectItem(item: T) {
    requestId++
    value = item
    query = ''
    editing = false
    open = false
    loading = false
    activeIndex = -1
    onchange?.(item)
  }

  async function clearSelection() {
    requestId++
    value = undefined
    query = ''
    editing = false
    items = []
    open = false
    loading = false
    activeIndex = -1
    onchange?.(undefined)
    await tick()
    inputEl?.focus()
  }

  async function startEditing() {
    if (disabled) return
    editing = true
    query = ''
    await tick()
    inputEl?.focus()
    oninput()
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) {
        oninput()
      } else if (items.length > 0) {
        activeIndex = (activeIndex + 1) % items.length
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        oninput()
      } else if (items.length > 0) {
        activeIndex = (activeIndex - 1 + items.length) % items.length
      }
    } else if (event.key === 'Enter' && open) {
      if (activeIndex >= 0 && activeIndex < items.length) {
        event.preventDefault()
        selectItem(items[activeIndex])
      }
    } else if (event.key === 'Escape' && (open || editing)) {
      event.preventDefault()
      event.stopPropagation()
      requestId++
      open = false
      loading = false
      if (editing) {
        editing = false
        query = ''
      }
    }
  }

  $effect(() => {
    if (!inputEl) return
    if (required && value === undefined && query.trim() !== '') {
      inputEl.setCustomValidity('Please select an option from the list.')
    } else {
      inputEl.setCustomValidity('')
    }
  })
</script>

<div class={['flex flex-col gap-1 min-w-0', clazz]}>
  {#if label}
    <Label
      for={id}
      text={label}
      class={[required && "after:content-['*'] after:text-red-500 after:ml-1"]}
    />
  {/if}

  {#if name && selectedItem !== undefined}
    <input type="hidden" {name} value={selectedItem} />
  {/if}

  <Popover
    bind:open
    trigger="manual"
    trapFocus={false}
    restoreFocus={false}
    unstyled
    class="rounded-xl backdrop-blur-xl w-96 max-w-[calc(100vw-1.5rem)]"
    onopenchange={(next) => {
      if (!next && editing) {
        editing = false
        query = ''
      }
    }}
  >
    {#snippet target(attachment)}
      <div {@attach attachment} class="relative w-full">
        {#if showingSelected && value !== undefined}
          <div class={['combobox-selected', disabled && 'opacity-60 pointer-events-none']}>
            <button
              {id}
              type="button"
              {disabled}
              onclick={startEditing}
              class={[
                sizeClass[size],
                'flex-1 min-w-0 flex items-center text-left text-sm leading-5 cursor-pointer rounded-xl focus:outline-none',
              ]}
            >
              {#if selectedSnippet}
                {@render selectedSnippet({ item: value })}
              {:else if itemSnippet}
                <div class="min-w-0 flex-1 truncate">
                  {@render itemSnippet({ item: value, selected: true, active: false })}
                </div>
              {:else}
                <span class="truncate">{itemLabel(value)}</span>
              {/if}
            </button>
            {#if clearable && !disabled}
              <button
                type="button"
                aria-label={$t('common.remove')}
                onclick={clearSelection}
                class="shrink-0 mr-1.5 p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-700/70 transition-colors cursor-pointer"
              >
                <Icon src={XMark} size="16" mini />
              </button>
            {/if}
          </div>
        {:else}
          <TextInput
            {id}
            {size}
            {disabled}
            required={required && value === undefined}
            autocomplete="off"
            role="combobox"
            aria-expanded={open}
            {...rest}
            bind:value={query}
            bind:element={inputEl}
            inlineAffixes
            {icon}
            {oninput}
            {onkeydown}
          />
        {/if}
      </div>
    {/snippet}

    <Material
      color="glass"
      elevation="xhigh"
      rounding="xl"
      padding="2xs"
      role="listbox"
      class="backdrop-blur-none! w-full max-h-96 overflow-auto flex flex-col gap-px"
      onmousedown={(e: MouseEvent) => e.preventDefault()}
    >
      {#if loading}
        <div class="w-full h-48 grid place-items-center">
          <Spinner width={24} />
        </div>
      {:else if items.length > 0}
        {#each items as item, index (itemKey(item))}
          {@const active = index == activeIndex}
          {@const selected = itemKey(item) == selectedItem}

          <div in:fly|global={{ duration: 800, easing: expoOut, y: -6, delay: index * 25 }}>
            <MenuButton
              onclick={() => selectItem(item)}
              onmouseenter={() => (activeIndex = index)}
              class={[active && 'bg-slate-200/70 dark:bg-zinc-800/80']}
            >
              {#if itemSnippet}
                {@render itemSnippet({ item, active, selected })}
              {:else}
                <span class="truncate">{itemLabel(item)}</span>
              {/if}
              {#if selected}
                <Icon
                  src={CheckCircle}
                  size="16"
                  mini
                  class="shrink-0 text-primary-900 dark:text-primary-100 ml-auto"
                />
              {/if}
            </MenuButton>
          </div>
        {/each}
      {:else}
        <div
          class="text-slate-600 dark:text-zinc-400 flex flex-col gap-2 p-4 items-center justify-center"
        >
          <Icon src={QuestionMarkCircle} solid size="28" />
          <span class="font-medium text-lg">{$t('routes.search.noResults.title')}</span>
        </div>
      {/if}
    </Material>
  </Popover>
</div>

<style>
  @reference '../../../../app.css';

  .combobox-selected {
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 100%;
    min-width: 0;
    border-radius: var(--radius-xl);
    border: 1px solid var(--color-slate-200);
    border-top-color: color-mix(in oklab, var(--color-slate-200), var(--color-slate-300));
    background: linear-gradient(to top, var(--color-white), var(--color-slate-100));
    transition:
      border-color 150ms,
      box-shadow 150ms;

    @variant dark {
      border-color: var(--color-zinc-800);
      border-bottom-color: var(--color-zinc-700);
      background: linear-gradient(
        to bottom,
        var(--color-zinc-900),
        color-mix(in oklab, var(--color-zinc-800) 50%, var(--color-zinc-900) 50%)
      );
    }

    @variant focus-within {
      border-color: var(--color-primary-900);
      box-shadow: 0 0 0 2px var(--color-slate-300);

      @variant dark {
        border-color: var(--color-primary-100);
        box-shadow: 0 0 0 2px var(--color-zinc-700);
      }
    }
  }
</style>
