<script lang="ts">
  import { type ListingType } from '#lib/api/types/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { searchParam } from '#lib/app/util.svelte.ts'
  import { page } from '$app/state'
  import { Option, Select } from 'mono-svelte'
  import { type SelectProps } from 'mono-svelte/forms/select/Select.svelte'
  import {
    GlobeAmericas,
    Icon,
    LightBulb,
    MapPin,
    Newspaper,
    ShieldCheck,
    type IconSource,
  } from 'svelte-hero-icons/dist'

  interface Props extends Omit<SelectProps<string>, 'onchange'> {
    selected: string
    navigate?: boolean
    changeDefault?: boolean
    showLabel?: boolean
    onchange?: (v: ListingType) => void
  }

  let { navigate = false, showLabel = true, children, onchange, ...rest }: Props = $props()

  const locationOptions = $derived<{ value: ListingType; icon: IconSource; label: string }[]>([
    { value: 'all', icon: GlobeAmericas, label: $t('filter.location.all') },
    { value: 'local', icon: MapPin, label: $t('filter.location.local') },
    { value: 'subscribed', icon: Newspaper, label: $t('filter.location.subscribed') },
    { value: 'suggested', icon: LightBulb, label: $t('filter.location.suggested') },
    { value: 'moderator_view', icon: ShieldCheck, label: $t('filter.location.moderator') },
  ])
  let value = $derived(rest.selected)
</script>

<Select
  {...rest}
  bind:value
  onchange={(v) => {
    if (navigate) searchParam(page.url, 'type', v!, 'page', 'cursor')
    onchange?.(value as ListingType)
  }}
>
  {#snippet customLabel()}
    {#if showLabel}
      <span class="flex items-center gap-1">
        <Icon src={GlobeAmericas} size="16" micro />
        {$t('filter.location.label')}
      </span>
    {/if}
  {/snippet}
  {#each locationOptions as option}
    <Option value={option.value} icon={option.icon}>
      {option.label}
    </Option>
  {/each}
  {@render children?.()}
</Select>
