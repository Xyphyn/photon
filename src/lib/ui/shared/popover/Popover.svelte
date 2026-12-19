<script lang="ts" module>
  import type { Snippet } from 'svelte'
  import type { Middleware, Placement, Strategy } from 'svelte-floating-ui/dom'
  import type { Attachment } from 'svelte/attachments'
  import type { ClassValue } from 'svelte/elements'

  export type PopoverTrigger = 'click' | 'hover' | 'manual'

  export interface PopoverProps {
    open?: boolean
    /** How the target element toggles the popover. Defaults to `'click'` (or `'hover'` when `openOnHover` is set). */
    trigger?: PopoverTrigger
    placement?: Placement
    strategy?: Strategy
    /** Distance in pixels between the target and popover when custom `middleware` is not provided. */
    offset?: number
    /** Match the popover width to the target (`true` = exact width, `'min'` = min-width). */
    sameWidth?: boolean | 'min'
    middleware?: Middleware[]
    /** Close when clicking outside the popover or on `[data-autoclose="true"]` items. */
    closeOnOutsideClick?: boolean
    /** Close when pressing Escape. */
    closeOnEscape?: boolean
    /** Trap keyboard focus inside the popover while open. Defaults to `true` only for `trigger="click"`. */
    trapFocus?: boolean
    /** Restore focus to the target when closed via Escape or trigger toggle. Defaults to `trapFocus`. */
    restoreFocus?: boolean
    /** Render `children` directly without the default `Material` wrapper. */
    unstyled?: boolean
    class?: ClassValue
    target?: Snippet<[Attachment]>
    children?: Snippet<[boolean]>
    onopenchange?: (open: boolean) => void

    /** @deprecated Use `trigger="hover"` instead. */
    openOnHover?: boolean
    /** @deprecated Use `closeOnOutsideClick` instead. */
    autoClose?: boolean
    /** @deprecated Use `class` instead. */
    popoverClass?: ClassValue
    /** @deprecated Use `unstyled` with `children` instead. */
    popover?: Snippet<[boolean]>
  }

  const POPOVER_CTX = Symbol('popover')

  interface PopoverContext {
    registerChild: (el: HTMLElement) => () => void
  }

  const origins: Record<Placement, string> = {
    bottom: 'top',
    'bottom-end': 'top right',
    'bottom-start': 'top left',
    left: 'right',
    'left-end': 'right bottom',
    'left-start': 'right top',
    right: 'left',
    'right-end': 'left bottom',
    'right-start': 'left top',
    top: 'bottom',
    'top-end': 'bottom right',
    'top-start': 'bottom left',
  }

  function getFocusable(root: HTMLElement): HTMLElement[] {
    return Array.from(root.querySelectorAll<HTMLElement>('*')).filter(
      (el) => el.tabIndex >= 0 && !el.hasAttribute('disabled') && el.offsetParent !== null,
    )
  }
</script>

<script lang="ts">
  import { Material } from 'mono-svelte'
  import { getContext, setContext } from 'svelte'
  import { createFloatingActions, type ComputeConfig } from 'svelte-floating-ui'
  import { flip, offset as offsetMiddleware, shift, size } from 'svelte-floating-ui/dom'
  import { expoOut } from 'svelte/easing'
  import { scale } from 'svelte/transition'
  import Portal from './Portal.svelte'

  let {
    open = $bindable(false),
    trigger,
    placement = 'bottom-start',
    strategy = 'fixed',
    offset = 6,
    sameWidth = false,
    middleware,
    closeOnOutsideClick,
    closeOnEscape = true,
    trapFocus,
    restoreFocus,
    unstyled = false,
    class: clazz = '',
    target,
    children,
    onopenchange,
    openOnHover = false,
    autoClose = true,
    popoverClass = '',
    popover,
  }: PopoverProps = $props()

  let resolvedTrigger = $derived<PopoverTrigger>(trigger ?? (openOnHover ? 'hover' : 'click'))
  let shouldCloseOnOutsideClick = $derived(closeOnOutsideClick ?? autoClose)
  let shouldTrapFocus = $derived(trapFocus ?? resolvedTrigger === 'click')
  let shouldRestoreFocus = $derived(restoreFocus ?? shouldTrapFocus)

  let triggerEl = $state<Element>()
  let popoverEl = $state<HTMLElement>()

  const parentPopover = getContext<PopoverContext | undefined>(POPOVER_CTX)
  const childPopovers = new Set<HTMLElement>()

  setContext<PopoverContext>(POPOVER_CTX, {
    registerChild(el) {
      childPopovers.add(el)
      const unregisterParent = parentPopover?.registerChild(el)
      return () => {
        childPopovers.delete(el)
        unregisterParent?.()
      }
    },
  })

  function setOpen(next: boolean, focusTrigger = false) {
    if (open === next) return
    open = next
    onopenchange?.(next)
    if (!next && focusTrigger && shouldRestoreFocus && triggerEl instanceof HTMLElement) {
      triggerEl.focus()
    }
  }

  let resolvedMiddleware = $derived.by(() => {
    const base = middleware ? [...middleware] : [offsetMiddleware(offset), shift(), flip()]
    if (sameWidth) {
      base.push(
        size({
          apply({ rects, elements }) {
            if (sameWidth === 'min') {
              elements.floating.style.minWidth = `${rects.reference.width}px`
            } else {
              elements.floating.style.width = `${rects.reference.width}px`
            }
          },
        }),
      )
    }
    return base
  })

  let floatingConfig = $derived<ComputeConfig>({
    strategy,
    placement,
    middleware: resolvedMiddleware,
    onComputed: ({ placement: computedPlacement }) => {
      if (popoverEl) {
        popoverEl.style.transformOrigin = origins[computedPlacement]
      }
    },
  })

  const [floatingRef, floatingContent] = createFloatingActions()

  const targetAttachment: Attachment = (element) => {
    triggerEl = element
    if (element instanceof HTMLElement || element instanceof SVGElement) {
      floatingRef(element)
    }

    const onMouseEnter = () => {
      if (resolvedTrigger === 'hover') setOpen(true)
    }
    const onMouseLeave = () => {
      if (resolvedTrigger === 'hover') setOpen(false)
    }
    const onFocusIn = () => {
      if (resolvedTrigger === 'hover') setOpen(true)
    }
    const onFocusOut = () => {
      if (resolvedTrigger === 'hover') setOpen(false)
    }
    const onClick = () => {
      if (resolvedTrigger === 'click') setOpen(!open, open)
    }

    element.addEventListener('mouseenter', onMouseEnter)
    element.addEventListener('mouseleave', onMouseLeave)
    element.addEventListener('focusin', onFocusIn)
    element.addEventListener('focusout', onFocusOut)
    element.addEventListener('click', onClick)

    return () => {
      element.removeEventListener('mouseenter', onMouseEnter)
      element.removeEventListener('mouseleave', onMouseLeave)
      element.removeEventListener('focusin', onFocusIn)
      element.removeEventListener('focusout', onFocusOut)
      element.removeEventListener('click', onClick)
      if (triggerEl === element) triggerEl = undefined
    }
  }

  $effect(() => {
    if (!open || !popoverEl) return
    return parentPopover?.registerChild(popoverEl)
  })

  $effect(() => {
    if (!open || !shouldTrapFocus || !popoverEl) return
    const root = popoverEl

    const focusables = getFocusable(root)
    if (focusables.length > 0 && !root.contains(document.activeElement)) {
      focusables[0].focus({ preventScroll: true })
    }

    const onKeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || childPopovers.size > 0) return

      const items = getFocusable(root)
      if (items.length === 0) return

      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement

      if (event.shiftKey) {
        if (!root.contains(active) || active === first) {
          event.preventDefault()
          last.focus()
        }
      } else if (!root.contains(active) || active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    root.addEventListener('keydown', onKeydown)
    return () => root.removeEventListener('keydown', onKeydown)
  })

  $effect(() => {
    if (!open || !shouldCloseOnOutsideClick) return

    const onDocumentClick = (event: MouseEvent) => {
      const path = event.composedPath()
      const clickedEl = event.target instanceof Element ? event.target : null

      if (triggerEl && path.includes(triggerEl)) return
      for (const child of childPopovers) {
        if (path.includes(child)) return
      }

      if (popoverEl && path.includes(popoverEl)) {
        if (clickedEl?.closest("[data-autoclose='false']")) return
        if (clickedEl?.closest("[data-autoclose='true']")) {
          setOpen(false, false)
        }
        return
      }

      setOpen(false, false)
    }

    document.addEventListener('click', onDocumentClick)
    return () => document.removeEventListener('click', onDocumentClick)
  })

  $effect(() => {
    if (!open || !closeOnEscape) return

    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && childPopovers.size === 0) {
        event.stopPropagation()
        setOpen(false, true)
      }
    }

    window.addEventListener('keydown', onKeydown)
    return () => window.removeEventListener('keydown', onKeydown)
  })
</script>

{@render target?.(targetAttachment)}

{#if open}
  <Portal class="z-150">
    <div
      transition:scale={{
        duration: 175,
        start: 0.95,
        opacity: 0,
        easing: expoOut,
      }}
      class={['z-150', popoverClass, clazz]}
      use:floatingContent={floatingConfig}
      bind:this={popoverEl}
    >
      {#if popover}
        {@render popover(open)}
      {:else if unstyled}
        {@render children?.(open)}
      {:else}
        <Material
          elevation="high"
          color="distinct"
          rounding="xl"
          padding="sm"
          class="flex flex-col"
        >
          {@render children?.(open)}
        </Material>
      {/if}
    </div>
  </Portal>
{/if}
