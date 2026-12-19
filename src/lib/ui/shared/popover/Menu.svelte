<script lang="ts" module>
  import type { ClassValue } from 'svelte/elements'
  import type { PopoverProps } from './Popover.svelte'

  export interface MenuProps extends Omit<PopoverProps, 'unstyled' | 'popover' | 'popoverClass'> {
    /** Extra classes applied to the inner menu `Material`. */
    listClass?: ClassValue
  }
</script>

<script lang="ts">
  import { Material, Popover } from 'mono-svelte'
  import { flip, offset as offsetMiddleware, shift } from 'svelte-floating-ui/dom'

  let {
    open = $bindable(false),
    placement = 'bottom-start',
    strategy = 'absolute',
    offset = 6,
    middleware,
    class: clazz = '',
    listClass = '',
    target,
    children,
    ...rest
  }: MenuProps = $props()

  let resolvedMiddleware = $derived(
    middleware ?? [offsetMiddleware(offset), shift({ padding: 6 }), flip()],
  )
</script>

<Popover
  bind:open
  {placement}
  {strategy}
  middleware={resolvedMiddleware}
  {target}
  unstyled
  class={['rounded-xl backdrop-blur-xl w-full max-w-72', clazz]}
  {...rest}
>
  <Material
    color="glass"
    elevation="xhigh"
    rounding="xl"
    padding="2xs"
    role="menu"
    class={[
      'backdrop-blur-none! w-full max-w-sm max-h-128 overflow-auto list-none select-none flex flex-col gap-px',
      listClass,
    ]}
  >
    {@render children?.(open)}
  </Material>
</Popover>
