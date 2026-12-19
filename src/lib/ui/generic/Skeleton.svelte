<script lang="ts">
  const sizes = {
    sm: 'h-20',
    md: 'h-30',
    lg: 'h-36',
  }

  interface Props {
    size?: keyof typeof sizes
    items?: 1 | 2 | 3
  }

  let { size = 'lg', items = 3 }: Props = $props()
</script>

<div class={['skeleton flex flex-col gap-2 w-full', sizes[size]]}>
  {#if items == 3}
    <div class="w-2/3 h-1/6 rounded-lg"></div>
  {/if}
  <div class="w-full h-4/6 rounded-lg"></div>
  {#if items >= 2}
    <div class="w-32 h-1/6 rounded-lg"></div>
  {/if}
</div>

<style>
  @reference '../../../app.css';

  .skeleton * {
    background: linear-gradient(
      to right,
      var(--color-slate-100),
      var(--color-slate-200),
      var(--color-slate-100)
    );
    border: 1px solid var(--color-slate-300);
    animation: pulse 1s infinite linear;

    @variant dark {
      border-color: var(--color-zinc-800);
      background-image: linear-gradient(
        to right,
        var(--color-zinc-925),
        var(--color-zinc-900),
        var(--color-zinc-925)
      ) !important;
    }
    background-size: 200%;
  }
</style>
