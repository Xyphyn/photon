<script lang="ts">
  import EndPlaceholder from '#lib/ui/layout/EndPlaceholder.svelte'
  import { CommonList } from '#lib/ui/layout/index.ts'
  import type { Snippet } from 'svelte'

  interface Props {
    title?: string
    description?: string
    badge?: Snippet
    children?: Snippet
  }

  let { title, description, badge, children }: Props = $props()
</script>

<section class="space-y-2">
  {#if title || description || badge}
    <EndPlaceholder
      color="none"
      size="md"
      class="flex flex-wrap items-center justify-between gap-2 px-1"
    >
      <div class="space-y-0.5 min-w-0">
        {#if title}
          <h2 class="text-slate-500 dark:text-zinc-300">{title}</h2>
        {/if}
        {#if description}
          <p class="text-sm text-slate-600 dark:text-zinc-400">{description}</p>
        {/if}
      </div>
      {#if badge}
        <div class="shrink-0">
          {@render badge()}
        </div>
      {/if}
    </EndPlaceholder>
  {/if}
  <CommonList>
    {@render children?.()}
  </CommonList>
</section>
