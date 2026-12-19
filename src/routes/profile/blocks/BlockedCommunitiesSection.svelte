<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import type { Community } from '#lib/api/types/index.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { loader } from '#lib/app/util.svelte.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.ts'
  import CommunityCombobox from '#lib/feature/community/CommunityCombobox.svelte'
  import CommunityLink from '#lib/feature/community/CommunityLink.svelte'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import { CommonList } from '#lib/ui/layout/index.ts'
  import { Button, toast } from 'mono-svelte'
  import { Plus, Trash } from 'svelte-hero-icons/dist'

  interface Props {
    communities: Community[]
  }

  let { communities }: Props = $props()

  let blocked = $derived(proxify([...communities]))
  let selectedCommunity = $state<Community>()
  let query = $state('')
  let adding = $state(false)
  let unblockingId = $state<number>()

  async function blockCommunity() {
    if (!selectedCommunity) return
    const target = selectedCommunity

    if (blocked.some((c) => c.id === target.id)) {
      selectedCommunity = undefined
      query = ''
      return
    }

    await loader(
      (v) => (adding = v),
      async () => {
        await client().blockCommunity({
          block: true,
          community_id: target.id,
        })

        blocked = [target, ...blocked]
        selectedCommunity = undefined
        query = ''
        toast({ content: $t('toast.blockedCommunity'), type: 'success' })
        profile.refreshUser()
      },
    )
  }

  async function unblockCommunity(id: number) {
    await loader(
      (v) => (unblockingId = v ? id : undefined),
      async () => {
        await client().blockCommunity({
          block: false,
          community_id: id,
        })

        blocked = blocked.filter((c) => c.id !== id)
        toast({ content: $t('toast.unblockedCommunity'), type: 'success' })
        profile.refreshUser()
      },
    )
  }
</script>

<FormSection
  title={$t('content.communities')}
  description={$t('routes.profile.blocks.empty.community.description')}
>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      blockCommunity()
    }}
    class="flex gap-2 items-center"
  >
    <div class="flex-1 min-w-0">
      <CommunityCombobox
        bind:value={selectedCommunity}
        bind:query
        placeholder={$t('routes.profile.blocks.searchCommunity')}
      />
    </div>
    <Button
      submit
      color="primary"
      rounding="xl"
      icon={Plus}
      loading={adding}
      disabled={adding || !selectedCommunity}
      class="shrink-0"
    >
      {$t('routes.profile.blocks.block')}
    </Button>
  </form>

  {#if blocked.length === 0}
    <p class="text-sm text-slate-500 dark:text-zinc-400">
      {$t('routes.profile.blocks.empty.community.title')}
    </p>
  {:else}
    <div class="max-h-80 overflow-auto">
      <CommonList animate={false} items={blocked}>
        {#snippet item(community)}
          <div class="flex items-center justify-between gap-3">
            <CommunityLink avatar avatarSize={32} showInstance {community} />
            <Button
              title={$t('routes.profile.blocks.unblock')}
              size="square-md"
              color="danger-subtle"
              icon={Trash}
              loading={unblockingId === community.id}
              disabled={unblockingId === community.id}
              onclick={() => unblockCommunity(community.id)}
            />
          </div>
        {/snippet}
      </CommonList>
    </div>
  {/if}
</FormSection>
