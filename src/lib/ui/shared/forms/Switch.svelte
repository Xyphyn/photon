<script lang="ts">
  import type { ClassValue, HTMLInputAttributes } from 'svelte/elements'

  interface Props extends HTMLInputAttributes {
    checked?: boolean
    labelClass?: string
    class?: ClassValue
    children?: import('svelte').Snippet
    description?: import('svelte').Snippet
  }

  let {
    checked = $bindable(),
    labelClass = '',
    class: clazz = '',
    children,
    description,
    ...rest
  }: Props = $props()
</script>

<label class={['switch-label', clazz]}>
  <div class="switch-track" class:checked>
    <input bind:checked type="checkbox" class="switch-input" {...rest} />
    <div class="switch-thumb"></div>
  </div>
  <div class={['flex flex-col switch-description', labelClass]}>
    {@render children?.()}
    {#if description}
      <span class="font-normal text-sm text-slate-600 dark:text-zinc-400">
        {@render description?.()}
      </span>
    {/if}
  </div>
</label>

<style>
  @reference '../../../../app.css';

  .switch-label {
    font-weight: normal;
    cursor: pointer;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: calc(var(--spacing) * 4);
  }

  .switch-track {
    box-sizing: border-box;
    position: relative;
    z-index: inherit;
    display: flex;
    flex-direction: row;
    flex-shrink: 0;
    width: calc(var(--spacing) * 11);
    height: calc(var(--spacing) * 6);
    padding: calc(var(--spacing) * 0.5);
    border-radius: calc(infinity * 1px);
    border: 1px solid var(--color-slate-200);
    border-bottom-color: var(--color-slate-300);
    background: linear-gradient(to bottom, var(--color-slate-100), var(--color-slate-200));
    box-shadow: 0px 1px 2px 0px --alpha(var(--color-slate-900) / 5%);
    cursor: pointer;
    transition:
      background 150ms ease,
      border-color 150ms ease;

    @variant dark {
      border-color: var(--color-zinc-800);
      border-bottom-color: var(--color-zinc-700);
      background: linear-gradient(to bottom, var(--color-zinc-900), var(--color-zinc-800));
      box-shadow: 0px 1px 2px 0px --alpha(var(--color-black) / 30%);
    }

    &.checked {
      border-color: var(--color-primary-900);
      background: linear-gradient(to bottom, var(--color-primary-800), var(--color-primary-900));
      box-shadow: 0px 1.5px 0px 0px var(--color-slate-500) inset;

      @variant dark {
        border-color: var(--color-primary-200);
        background: linear-gradient(to bottom, var(--color-primary-100), var(--color-primary-200));
        box-shadow: 0px 1.5px 0px 0px --alpha(var(--color-white) / 100%) inset;
      }
    }

    &:has(.switch-input:focus-visible) {
      outline: 2px solid var(--color-slate-300);
      outline-offset: 2px;

      @variant dark {
        outline-color: var(--color-zinc-700);
      }
    }
  }

  .switch-input {
    appearance: none;
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    cursor: pointer;
    z-index: 10;
  }

  .switch-thumb {
    box-sizing: border-box;
    width: calc(var(--spacing) * 5);
    height: 100%;
    border-radius: calc(infinity * 1px);
    background-color: var(--color-white);
    box-shadow: 0px 1px 2px 0px --alpha(var(--color-slate-900) / 15%);
    transition: all 200ms cubic-bezier(0.175, 0.885, 0.32, 1.275);

    @variant dark {
      background-color: var(--color-zinc-200);
    }
  }

  .switch-track.checked .switch-thumb {
    transform: translateX(calc(var(--spacing) * 4.5));

    @variant dark {
      background-color: var(--color-zinc-900);
    }

    @variant rtl {
      transform: translateX(calc(var(--spacing) * -4.5));
    }
  }

  .switch-track:active .switch-thumb {
    width: calc(var(--spacing) * 5.5);
  }

  .switch-track.checked:active .switch-thumb {
    transform: translateX(calc(var(--spacing) * 4));

    @variant rtl {
      transform: translateX(calc(var(--spacing) * -4));
    }
  }
</style>
