<script lang="ts">
  import { Material } from 'mono-svelte'
  import type { ComponentProps, Snippet } from 'svelte'
  import type { ClassValue } from 'svelte/elements'

  type MaterialProps = ComponentProps<typeof Material>

  interface Props {
    title?: string
    description?: string
    color?: MaterialProps['color']
    padding?: MaterialProps['padding']
    rounding?: MaterialProps['rounding']
    elevation?: MaterialProps['elevation']
    class?: ClassValue
    actions?: Snippet
    children?: Snippet
  }

  let {
    title,
    description,
    color = 'uniform',
    padding = 'lg',
    rounding = '2xl',
    elevation = 'low',
    class: clazz = '',
    actions,
    children,
  }: Props = $props()

  let mutedDescription = $derived(
    color == 'uniform' ||
      color == 'default' ||
      color == 'distinct' ||
      color == 'transparent' ||
      color == 'none',
  )
</script>

<Material {color} {padding} {rounding} {elevation} class={['flex flex-col gap-4', clazz]}>
  {#if title || description || actions}
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="space-y-0.5 min-w-0">
        {#if title}
          <h2 class="text-base font-medium tracking-tight">{title}</h2>
        {/if}
        {#if description}
          <p
            class={[
              'text-sm',
              mutedDescription ? 'text-slate-500 dark:text-zinc-400' : 'opacity-80',
            ]}
          >
            {description}
          </p>
        {/if}
      </div>
      {#if actions}
        <div class="shrink-0">
          {@render actions()}
        </div>
      {/if}
    </div>
  {/if}
  {@render children?.()}
</Material>
