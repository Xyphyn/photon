<script lang="ts">
  import { t } from '#lib/app/i18n/index.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.js'
  import PictrsImage from '#lib/feature/user/PictrsImage.svelte'
  import Fixate from '#lib/ui/generic/Fixate.svelte'
  import { Header, Pageination } from '#lib/ui/layout/index.ts'
  import { flip } from 'svelte/animate'
  import { expoInOut } from 'svelte/easing'

  let { data } = $props()
  let images = $derived(proxify(data.images))
</script>

<Header pageHeader>{$t('routes.admin.media.title')}</Header>
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {#each images as image (image.local_image.pictrs_alias)}
    <div animate:flip={{ duration: 500, easing: expoInOut }}>
      <PictrsImage
        image={image.local_image}
        ondelete={() =>
          images.splice(
            data.images.findIndex(
              (i) => i.local_image.pictrs_alias == image.local_image.pictrs_alias,
            ),
            1,
          )}
      />
    </div>
  {/each}
</div>
{#if data.params.next != null || data.params.prev != null}
  <Fixate placement="bottom">
    <Pageination
      href={(cursor) => `?cursor=${cursor}`}
      cursor={{
        next: data.params.next,
        back: data.params.prev,
      }}
      hasMore={data.params.next != null}
    />
  </Fixate>
{/if}
